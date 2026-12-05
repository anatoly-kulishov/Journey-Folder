import { compareIsoDates, formatRuDate } from "./dates";
import type { CityStay, Transport, Trip } from "./types";

const KIND_RU: Record<string, string> = {
  flight: "Самолёт",
  train: "Поезд",
  bus: "Автобус",
  car: "Машина",
  other: "Переезд",
};

export type RouteRow =
  | {
      kind: "city";
      id: string;
      sortKey: string;
      dateLabel: string;
      title: string;
      city: CityStay;
    }
  | {
      kind: "transport";
      id: string;
      sortKey: string;
      dateLabel: string;
      title: string;
      detail: string;
      transport: Transport;
    };

function cityWindow(c: CityStay): string {
  if (c.dateFrom && c.dateTo) {
    return `${formatRuDate(c.dateFrom)} - ${formatRuDate(c.dateTo)}`;
  }
  if (c.dateFrom) return formatRuDate(c.dateFrom);
  return c.textWindow ?? "-";
}

function cityRow(c: CityStay): RouteRow {
  return {
    kind: "city",
    id: `route-city-${c.id}`,
    sortKey: `${c.dateFrom ?? "9999"}-${String(c.sortOrder).padStart(3, "0")}-c`,
    dateLabel: cityWindow(c),
    title: c.name,
    city: c,
  };
}

function transportRow(t: Transport): RouteRow {
  const kind = KIND_RU[t.kind] ?? "Переезд";
  return {
    kind: "transport",
    id: `route-tr-${t.id}`,
    sortKey: `${t.date ?? "9999"}-${t.time ?? "99:99"}-t`,
    dateLabel: t.date
      ? `${formatRuDate(t.date)}${t.time ? ` · ${t.time}` : ""}`
      : "-",
    title: `${t.fromLabel} → ${t.toLabel}`,
    detail: kind,
    transport: t,
  };
}

function transportSort(a: Transport, b: Transport): number {
  const da = a.date ?? "";
  const db = b.date ?? "";
  if (da !== db) return da.localeCompare(db);
  return (a.time ?? "").localeCompare(b.time ?? "");
}

/**
 * Single itinerary: inbound leg, then city stay.
 * Reads as Северный → переезд → Южный, not cities then all legs.
 */
export function buildRouteBoard(trip: Trip): RouteRow[] {
  const cities = [...trip.cities].sort((a, b) => a.sortOrder - b.sortOrder);
  const used = new Set<string>();
  const rows: RouteRow[] = [];

  for (const city of cities) {
    const inbound = trip.transports
      .filter((t) => t.toCityId === city.id && !used.has(t.id))
      .sort(transportSort);
    for (const t of inbound) {
      used.add(t.id);
      rows.push(transportRow(t));
    }
    rows.push(cityRow(city));
  }

  const leftovers = trip.transports
    .filter((t) => !used.has(t.id))
    .sort(transportSort);
  for (const t of leftovers) {
    rows.push(transportRow(t));
  }

  return rows;
}

export function pickNextTransport(
  trip: Trip,
  fromDate?: string,
): Transport | null {
  const sorted = [...trip.transports].sort(transportSort);
  if (!fromDate) return sorted[0] ?? null;
  const upcoming = sorted.find(
    (t) => t.date && compareIsoDates(t.date, fromDate) >= 0,
  );
  return upcoming ?? sorted[0] ?? null;
}

export function transportKindLabel(kind: string): string {
  return KIND_RU[kind] ?? kind;
}
