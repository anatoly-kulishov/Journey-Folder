import { formatRuDate, formatRuDateTime } from "./dates";
import { escapeHtml, safeHref } from "./escape";
import { sortOpenItemsChrono } from "./openItems";
import {
  buildRouteBoard,
  pickNextTransport,
  transportKindLabel,
} from "./routeBoard";
import type { PartnerSnapshotOptions, Trip } from "./types";

export type PartnerView = {
  title: string;
  exportedAt: string;
  exportedAtLabel: string;
  nextTransport: {
    dateLabel: string;
    time?: string;
    kind: string;
    from: string;
    to: string;
  } | null;
  bookedStay: {
    cityName: string;
    title: string;
    datesLabel: string;
    address?: string;
  } | null;
  openItems: { title: string; deadlineLabel?: string }[];
  cities: { name: string; windowLabel: string }[];
  routeLines: { when: string; title: string; detail?: string }[];
};

function windowLabel(from?: string, to?: string, text?: string): string {
  if (from && to) return `${formatRuDate(from)} - ${formatRuDate(to)}`;
  if (from) return formatRuDate(from);
  if (text) return text;
  return "-";
}

export function buildPartnerView(
  trip: Trip,
  options: PartnerSnapshotOptions,
): PartnerView {
  const next = pickNextTransport(trip);

  let bookedStay: PartnerView["bookedStay"] = null;
  for (const city of [...trip.cities].sort((a, b) => a.sortOrder - b.sortOrder)) {
    const stay = city.stays.find((s) => s.status === "booked");
    if (!stay) continue;
    const showAddress =
      Boolean(stay.address) &&
      (options.includeBookedStayAddress ||
        Boolean(stay.includeAddressInPartnerSnapshot));
    bookedStay = {
      cityName: city.name,
      title: stay.title,
      datesLabel: windowLabel(stay.dateFrom, stay.dateTo),
      address: showAddress ? stay.address : undefined,
    };
    break;
  }

  const openItems = sortOpenItemsChrono(trip.openItems)
    .filter((i) => i.status === "open")
    .slice(0, 12)
    .map((i) => ({
      title: i.title,
      deadlineLabel: i.deadline ? formatRuDate(i.deadline) : undefined,
    }));

  const routeLines = buildRouteBoard(trip).map((row) =>
    row.kind === "city"
      ? { when: row.dateLabel, title: row.title }
      : {
          when: row.dateLabel,
          title: row.title,
          detail: row.detail,
        },
  );

  return {
    title: trip.title,
    exportedAt: options.exportedAt,
    exportedAtLabel: formatRuDateTime(options.exportedAt),
    nextTransport: next
      ? {
          dateLabel: next.date ? formatRuDate(next.date) : "-",
          time: next.time,
          kind: transportKindLabel(next.kind),
          from: next.fromLabel,
          to: next.toLabel,
        }
      : null,
    bookedStay,
    openItems,
    cities: [...trip.cities]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((c) => ({
        name: c.name,
        windowLabel: windowLabel(c.dateFrom, c.dateTo, c.textWindow),
      })),
    routeLines,
  };
}

export function partnerHtmlContainsLeak(html: string, trip: Trip): string[] {
  const leaks: string[] = [];
  for (const t of trip.transports) {
    if (t.pnr && html.includes(t.pnr)) leaks.push(`PNR ${t.pnr}`);
  }
  for (const pin of trip.copyPins) {
    if (pin.value && html.includes(pin.value)) leaks.push(`pin ${pin.label}`);
  }
  for (const city of trip.cities) {
    for (const stay of city.stays) {
      if (stay.bookingRef && html.includes(stay.bookingRef)) {
        leaks.push(`bookingRef ${stay.bookingRef}`);
      }
      if (stay.phone && html.includes(stay.phone)) leaks.push(`phone ${stay.phone}`);
    }
  }
  return leaks;
}

export function renderPartnerSnapshotHtml(
  trip: Trip,
  options: PartnerSnapshotOptions,
): string {
  const view = buildPartnerView(trip, options);
  const next = view.nextTransport;
  const stay = view.bookedStay;

  const routeHtml = view.routeLines
    .map(
      (r) =>
        `<div class="line"><span class="when">${escapeHtml(r.when)}</span><span class="body"><span class="t">${escapeHtml(r.title)}</span>${r.detail ? `<span class="s">${escapeHtml(r.detail)}</span>` : ""}</span></div>`,
    )
    .join("");

  const cityChips = view.cities
    .map((c) => `<span class="chip">${escapeHtml(c.name)}</span>`)
    .join("");

  return `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="color-scheme" content="light" />
<title>${escapeHtml(view.title)} · снимок</title>
<style>
  :root {
    --bg:#EBEFEC; --card:#fff; --ink:#182620; --muted:#52635A;
    --line:#d2dcd6; --accent:#285A46; --radius:12px;
    --safe-b:env(safe-area-inset-bottom,0px); --safe-t:env(safe-area-inset-top,0px);
  }
  *{box-sizing:border-box}
  body{
    margin:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;
    background:var(--bg);color:var(--ink);line-height:1.4;font-size:16px;
    padding:calc(12px + var(--safe-t)) 16px calc(24px + var(--safe-b));
  }
  @media(min-width:600px){body{max-width:560px;margin:0 auto}}
  .mark{margin:0;font-size:12px;font-weight:700;color:var(--muted)}
  h1{margin:4px 0 0;font-size:24px;letter-spacing:-0.03em;font-weight:750}
  .meta{margin:6px 0 14px;font-size:13px;color:var(--muted)}
  .hero{
    background:var(--card);border:1px solid var(--line);border-radius:var(--radius);
    padding:16px;margin:0 0 12px;
  }
  .block{padding:12px 0;border-top:1px solid var(--line)}
  .block:first-child{border-top:0;padding-top:0}
  .eyebrow{margin:0 0 6px;font-size:12px;font-weight:800;letter-spacing:0.05em;text-transform:uppercase;color:var(--muted)}
  .when{margin:0;font-size:20px;font-weight:750;letter-spacing:-0.02em}
  .dir{margin:4px 0 0;font-size:16px;font-weight:650}
  .kind{margin:4px 0 0;font-size:13px;color:var(--muted)}
  .address{margin:8px 0 0;font-size:16px;font-weight:500;white-space:pre-wrap;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text}
  .chips{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}
  .chip{display:inline-flex;align-items:center;min-height:36px;padding:6px 10px;border:1px solid var(--line);border-radius:999px;background:#fff;font-size:13px;font-weight:650;color:var(--accent)}
  .card{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:14px 16px;margin:0 0 10px}
  .part{margin:0 0 10px;font-size:12px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:var(--muted)}
  .line{display:flex;gap:10px;padding:12px 0;border-top:1px solid var(--line)}
  .line:first-of-type{border-top:0;padding-top:0}
  .line .when{flex:0 0 6.2rem;font-size:13px;color:var(--muted);font-weight:500}
  .line .body{flex:1;min-width:0}
  .line .t{display:block;font-size:16px;font-weight:650}
  .line .s{display:block;margin-top:3px;font-size:13px;color:var(--muted)}
  .foot{margin-top:14px;font-size:12px;color:var(--muted)}
</style>
</head>
<body>
  <p class="mark">Journey Folder</p>
  <h1>${escapeHtml(view.title)}</h1>
  <p class="meta">Снимок от ${escapeHtml(view.exportedAtLabel)} · Только просмотр</p>

  <section class="hero">
    ${
      next
        ? `<div class="block">
      <p class="eyebrow">Следующий переезд по снимку</p>
      <p class="when">${escapeHtml(next.dateLabel)}${next.time ? ` · ${escapeHtml(next.time)}` : ""}</p>
      <p class="dir">${escapeHtml(next.from)} → ${escapeHtml(next.to)}</p>
      <p class="kind">${escapeHtml(next.kind)}</p>
    </div>`
        : `<div class="block"><p class="eyebrow">Следующий переезд по снимку</p><p class="when">Не указан</p></div>`
    }
    ${
      stay
        ? `<div class="block">
      <p class="eyebrow">Жильё · ${escapeHtml(stay.cityName)}</p>
      <p class="dir">${escapeHtml(stay.title)}</p>
      <p class="kind">${escapeHtml(stay.datesLabel)} · Забронировано</p>
      ${stay.address ? `<p class="address">${escapeHtml(stay.address)}</p>` : ""}
    </div>`
        : ""
    }
  </section>

  <div class="chips">${cityChips}<span class="chip">Маршрут</span></div>

  <section class="card">
    <p class="part">Маршрут</p>
    ${routeHtml || `<p class="kind">Пусто</p>`}
  </section>

  <p class="foot">Фиксированный снимок. Новая версия = новый файл. Без паспортов, PNR и полисов.</p>
</body>
</html>`;
}

export function downloadBlob(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function glanceSafeLink(url: string | undefined): string | null {
  return safeHref(url);
}
