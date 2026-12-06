import { z } from "zod";
import { isIsoDate } from "./dates";
import type {
  DocRuleKind,
  OpenItem,
  OpenStage,
  PlaceTag,
  Transport,
  TransportKind,
  Trip,
  TripFile,
} from "./types";

export type ValidationResult =
  | { ok: true; file: TripFile }
  | { ok: false; errors: string[] };

/** Versioned envelope for import and storage. Nested trip shape stays in validateTrip. */
export const tripFileEnvelopeSchema = z.object({
  version: z.literal(1, {
    errorMap: () => ({
      message:
        "Неизвестная версия файла. Ожидается version: 1. Файл не импортирован.",
    }),
  }),
  trips: z.array(z.unknown()),
  activeTripId: z.union([z.string(), z.null()]).optional(),
  storageStamp: z.number().finite().optional(),
});

const MAX_TRIPS = 50;
const MAX_STRING = 4000;
const MAX_CITIES = 40;
const MAX_ITEMS = 200;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown, path: string, errors: string[]): string | null {
  if (typeof value !== "string") {
    errors.push(`${path}: ожидается строка`);
    return null;
  }
  if (value.length > MAX_STRING) {
    errors.push(`${path}: слишком длинная строка`);
    return null;
  }
  return value;
}

function optionalIso(value: unknown, path: string, errors: string[]): string | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  const s = asString(value, path, errors);
  if (s === null) return undefined;
  if (!isIsoDate(s)) {
    errors.push(`${path}: дата должна быть YYYY-MM-DD`);
    return undefined;
  }
  return s;
}

function optionalUrl(value: unknown, path: string, errors: string[]): string | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  const s = asString(value, path, errors);
  if (s === null) return undefined;
  if (!/^(https?:|mailto:|tel:|geo:)/i.test(s)) {
    errors.push(`${path}: недопустимая схема URL`);
    return undefined;
  }
  return s;
}

function validateTrip(raw: unknown, index: number, errors: string[]): Trip | null {
  if (!isRecord(raw)) {
    errors.push(`trips[${index}]: не объект`);
    return null;
  }
  const id = asString(raw.id, `trips[${index}].id`, errors);
  const title = asString(raw.title, `trips[${index}].title`, errors);
  const lastModified = asString(raw.lastModified, `trips[${index}].lastModified`, errors);
  const homeCurrency = asString(raw.homeCurrency, `trips[${index}].homeCurrency`, errors);
  if (!id || !title || !lastModified || !homeCurrency) return null;

  if (!Array.isArray(raw.cities) || raw.cities.length > MAX_CITIES) {
    errors.push(`trips[${index}].cities: неверный список`);
    return null;
  }
  if (!Array.isArray(raw.openItems) || raw.openItems.length > MAX_ITEMS) {
    errors.push(`trips[${index}].openItems: неверный список`);
    return null;
  }
  if (!Array.isArray(raw.transports) || raw.transports.length > MAX_ITEMS) {
    errors.push(`trips[${index}].transports: неверный список`);
    return null;
  }
  if (!Array.isArray(raw.docRules) || raw.docRules.length > MAX_ITEMS) {
    errors.push(`trips[${index}].docRules: неверный список`);
    return null;
  }
  if (!Array.isArray(raw.travelers) || raw.travelers.length > MAX_ITEMS) {
    errors.push(`trips[${index}].travelers: неверный список`);
    return null;
  }
  if (!Array.isArray(raw.copyPins) || raw.copyPins.length > MAX_ITEMS) {
    errors.push(`trips[${index}].copyPins: неверный список`);
    return null;
  }

  const cityIds = new Set<string>();
  const cities = [];
  for (let i = 0; i < raw.cities.length; i++) {
    const c = raw.cities[i];
    if (!isRecord(c)) {
      errors.push(`trips[${index}].cities[${i}]: не объект`);
      continue;
    }
    const cid = asString(c.id, `trips[${index}].cities[${i}].id`, errors);
    const name = asString(c.name, `trips[${index}].cities[${i}].name`, errors);
    if (!cid || !name) continue;
    cityIds.add(cid);
    if (!Array.isArray(c.stays) || !Array.isArray(c.places)) {
      errors.push(`trips[${index}].cities[${i}]: stays/places`);
      continue;
    }
    cities.push({
      id: cid,
      name,
      country: typeof c.country === "string" ? c.country : undefined,
      dateFrom: optionalIso(c.dateFrom, `trips[${index}].cities[${i}].dateFrom`, errors),
      dateTo: optionalIso(c.dateTo, `trips[${index}].cities[${i}].dateTo`, errors),
      textWindow: typeof c.textWindow === "string" ? c.textWindow : undefined,
      weatherNote: typeof c.weatherNote === "string" ? c.weatherNote : undefined,
      note: typeof c.note === "string" ? c.note : undefined,
      guideUrl: optionalUrl(c.guideUrl, `trips[${index}].cities[${i}].guideUrl`, errors),
      sortOrder: typeof c.sortOrder === "number" ? c.sortOrder : i,
      stays: c.stays.filter(isRecord).map((s, si) => ({
        id: String(s.id ?? `stay_${si}`),
        title: String(s.title ?? "Жильё"),
        dateFrom: optionalIso(s.dateFrom, `stay.dateFrom`, errors),
        dateTo: optionalIso(s.dateTo, `stay.dateTo`, errors),
        url: optionalUrl(s.url, `stay.url`, errors),
        status: s.status === "booked" ? ("booked" as const) : ("candidate" as const),
        priceHint:
          isRecord(s.priceHint) && typeof s.priceHint.amount === "number"
            ? {
                amount: s.priceHint.amount,
                currency: String(s.priceHint.currency ?? "RUB"),
              }
            : undefined,
        bookingRef: typeof s.bookingRef === "string" ? s.bookingRef : undefined,
        address: typeof s.address === "string" ? s.address : undefined,
        phone: typeof s.phone === "string" ? s.phone : undefined,
        notes: typeof s.notes === "string" ? s.notes : undefined,
        includeAddressInPartnerSnapshot: Boolean(s.includeAddressInPartnerSnapshot),
      })),
      places: c.places.filter(isRecord).map((p, pi) => {
        const tag: PlaceTag =
          p.tag === "food" ||
          p.tag === "coffee" ||
          p.tag === "sight" ||
          p.tag === "day" ||
          p.tag === "link"
            ? p.tag
            : "other";
        return {
          id: String(p.id ?? `place_${pi}`),
          title: String(p.title ?? "Место"),
          mapsUrl: optionalUrl(p.mapsUrl, `place.mapsUrl`, errors),
          area: typeof p.area === "string" ? p.area : undefined,
          tag,
          notes: typeof p.notes === "string" ? p.notes : undefined,
        };
      }),
    });
  }

  const transports: Transport[] = raw.transports.filter(isRecord).map((t, ti) => {
    const kind: TransportKind =
      t.kind === "flight" ||
      t.kind === "train" ||
      t.kind === "bus" ||
      t.kind === "car"
        ? t.kind
        : "other";
    return {
      id: String(t.id ?? `tr_${ti}`),
      kind,
      title: String(t.title ?? "Переезд"),
      fromLabel: String(t.fromLabel ?? ""),
      toLabel: String(t.toLabel ?? ""),
      date: optionalIso(t.date, `transport.date`, errors),
      time: typeof t.time === "string" ? t.time : undefined,
      pnr: typeof t.pnr === "string" ? t.pnr : undefined,
      orderRef: typeof t.orderRef === "string" ? t.orderRef : undefined,
      url: optionalUrl(t.url, `transport.url`, errors),
      status: t.status === "booked" ? ("booked" as const) : ("needed" as const),
      fromCityId:
        typeof t.fromCityId === "string" && cityIds.has(t.fromCityId)
          ? t.fromCityId
          : undefined,
      toCityId:
        typeof t.toCityId === "string" && cityIds.has(t.toCityId)
          ? t.toCityId
          : undefined,
    };
  });

  const openItems: OpenItem[] = raw.openItems.filter(isRecord).map((o, oi) => {
    let stage: OpenStage | undefined;
    if (
      o.stage === "before_departure" ||
      o.stage === "in_city" ||
      o.stage === "before_next_city"
    ) {
      stage = o.stage;
    }
    const cityStayId =
      typeof o.cityStayId === "string" && cityIds.has(o.cityStayId)
        ? o.cityStayId
        : undefined;
    return {
      id: String(o.id ?? `open_${oi}`),
      title: String(o.title ?? "Пункт"),
      status: o.status === "done" ? ("done" as const) : ("open" as const),
      priority: typeof o.priority === "number" ? o.priority : 0,
      deadline: optionalIso(o.deadline, `open.deadline`, errors),
      stage,
      cityStayId,
      legId: typeof o.legId === "string" ? o.legId : undefined,
      url: optionalUrl(o.url, `open.url`, errors),
      notes: typeof o.notes === "string" ? o.notes : undefined,
      sortOrder: typeof o.sortOrder === "number" ? o.sortOrder : oi,
    };
  });

  const docRules = raw.docRules.filter(isRecord).map((d, di) => {
    const kind: DocRuleKind =
      d.kind === "visa" ||
      d.kind === "prearrival" ||
      d.kind === "tdac" ||
      d.kind === "insurance" ||
      d.kind === "passport_rule" ||
      d.kind === "limit"
        ? d.kind
        : "other";
    return {
      id: String(d.id ?? `doc_${di}`),
      kind,
      title: String(d.title ?? "Лимит"),
      deadline: optionalIso(d.deadline, `doc.deadline`, errors),
      validUntil: optionalIso(d.validUntil, `doc.validUntil`, errors),
      url: optionalUrl(d.url, `doc.url`, errors),
      officialCheckedAt: optionalIso(d.officialCheckedAt, `doc.checked`, errors),
      notes: typeof d.notes === "string" ? d.notes : undefined,
    };
  });

  const travelers = raw.travelers.filter(isRecord).map((t, ti) => ({
    id: String(t.id ?? `trav_${ti}`),
    name: String(t.name ?? "Участник"),
    passportExpiry: optionalIso(t.passportExpiry, `trav.expiry`, errors),
  }));

  const copyPins = raw.copyPins.filter(isRecord).map((p, pi) => ({
    id: String(p.id ?? `pin_${pi}`),
    label: String(p.label ?? "Пин"),
    value: String(p.value ?? ""),
  }));

  return {
    id,
    title,
    dateFrom: optionalIso(raw.dateFrom, `trips[${index}].dateFrom`, errors),
    dateTo: optionalIso(raw.dateTo, `trips[${index}].dateTo`, errors),
    lastModified,
    homeCurrency,
    travelers,
    cities,
    openItems,
    transports,
    docRules,
    copyPins,
    appsNote: typeof raw.appsNote === "string" ? raw.appsNote : undefined,
    foodNote: typeof raw.foodNote === "string" ? raw.foodNote : undefined,
    fxForeignCurrency:
      typeof raw.fxForeignCurrency === "string" ? raw.fxForeignCurrency : undefined,
    fxRate: typeof raw.fxRate === "number" ? raw.fxRate : undefined,
    fxUpdatedAt: typeof raw.fxUpdatedAt === "string" ? raw.fxUpdatedAt : undefined,
  };
}

export function validateTripFile(input: unknown): ValidationResult {
  const envelope = tripFileEnvelopeSchema.safeParse(input);
  if (!envelope.success) {
    const issues = envelope.error.issues.map((issue) => {
      if (issue.path.length === 0 || issue.path[0] === "version") {
        return issue.message.includes("версия") || issue.message.includes("version")
          ? issue.message
          : `Неизвестная версия файла. Ожидается version: 1. Файл не импортирован.`;
      }
      if (issue.path[0] === "trips") return "trips должен быть массивом";
      return `${issue.path.join(".")}: ${issue.message}`;
    });
    return { ok: false, errors: issues.length ? issues : ["Корень должен быть объектом"] };
  }

  const errors: string[] = [];
  const raw = envelope.data;
  if (raw.trips.length > MAX_TRIPS) {
    return { ok: false, errors: [`Слишком много поездок (макс ${MAX_TRIPS})`] };
  }

  const trips: Trip[] = [];
  for (let i = 0; i < raw.trips.length; i++) {
    const trip = validateTrip(raw.trips[i], i, errors);
    if (trip) trips.push(trip);
  }

  let activeTripId: string | null = null;
  if (raw.activeTripId === null || raw.activeTripId === undefined) {
    activeTripId = trips[0]?.id ?? null;
  } else {
    activeTripId = trips.some((t) => t.id === raw.activeTripId)
      ? raw.activeTripId
      : (trips[0]?.id ?? null);
  }

  const storageStamp =
    typeof raw.storageStamp === "number" ? raw.storageStamp : Date.now();

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    file: {
      version: 1,
      trips,
      activeTripId,
      storageStamp,
    },
  };
}

export function emptyTripFile(): TripFile {
  return {
    version: 1,
    trips: [],
    activeTripId: null,
    storageStamp: Date.now(),
  };
}
