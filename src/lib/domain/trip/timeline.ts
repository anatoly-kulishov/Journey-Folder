import { compareIsoDates, formatRuDate } from "./dates";
import type { Trip } from "./types";

export type TimelineEntry = {
  id: string;
  date?: string;
  dateLabel: string;
  kind: "city" | "transport" | "open" | "doc";
  title: string;
  anchorId: string;
};

export function buildTimeline(trip: Trip): TimelineEntry[] {
  const entries: TimelineEntry[] = [];

  for (const c of trip.cities) {
    entries.push({
      id: `tl_city_${c.id}`,
      date: c.dateFrom,
      dateLabel: c.dateFrom
        ? formatRuDate(c.dateFrom) + (c.dateTo ? ` - ${formatRuDate(c.dateTo)}` : "")
        : c.textWindow ?? "без даты",
      kind: "city",
      title: c.name,
      anchorId: `city-${c.id}`,
    });
  }

  for (const t of trip.transports) {
    entries.push({
      id: `tl_tr_${t.id}`,
      date: t.date,
      dateLabel: t.date
        ? `${formatRuDate(t.date)}${t.time ? `, ${t.time}` : ""}`
        : "без даты",
      kind: "transport",
      title: `${t.fromLabel} → ${t.toLabel}`,
      anchorId: `transport-${t.id}`,
    });
  }

  for (const o of trip.openItems) {
    if (!o.deadline || o.status === "done") continue;
    entries.push({
      id: `tl_open_${o.id}`,
      date: o.deadline,
      dateLabel: formatRuDate(o.deadline),
      kind: "open",
      title: o.title,
      anchorId: `open-${o.id}`,
    });
  }

  for (const d of trip.docRules) {
    if (!d.deadline) continue;
    entries.push({
      id: `tl_doc_${d.id}`,
      date: d.deadline,
      dateLabel: formatRuDate(d.deadline),
      kind: "doc",
      title: d.title,
      anchorId: `doc-${d.id}`,
    });
  }

  return entries.sort((a, b) => {
    if (!a.date && !b.date) return 0;
    if (!a.date) return 1;
    if (!b.date) return -1;
    return compareIsoDates(a.date, b.date);
  });
}
