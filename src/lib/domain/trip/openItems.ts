import { compareIsoDates } from "./dates";
import type { OpenItem, Trip } from "./types";

export function sortOpenItemsChrono(items: OpenItem[]): OpenItem[] {
  return [...items].sort((a, b) => {
    if (a.status !== b.status) {
      return a.status === "open" ? -1 : 1;
    }
    if (a.deadline && b.deadline) {
      const c = compareIsoDates(a.deadline, b.deadline);
      if (c !== 0) return c;
    }
    if (a.deadline && !b.deadline) return -1;
    if (!a.deadline && b.deadline) return 1;
    return a.sortOrder - b.sortOrder || a.priority - b.priority;
  });
}

export function sortOpenItemsManual(items: OpenItem[]): OpenItem[] {
  return [...items].sort((a, b) => a.sortOrder - b.sortOrder);
}

export type TodayBucket = {
  overdue: OpenItem[];
  today: OpenItem[];
  upcoming: OpenItem[];
};

export function selectOpenByToday(
  trip: Trip,
  today: string,
  horizonDays = 3,
): TodayBucket {
  const open = trip.openItems.filter((i) => i.status === "open" && i.deadline);
  const overdue: OpenItem[] = [];
  const todayItems: OpenItem[] = [];
  const upcoming: OpenItem[] = [];

  const horizonEnd = addDaysSafe(today, horizonDays);

  for (const item of open) {
    const d = item.deadline;
    if (!d) continue;
    if (compareIsoDates(d, today) < 0) overdue.push(item);
    else if (d === today) todayItems.push(item);
    else if (compareIsoDates(d, horizonEnd) <= 0) upcoming.push(item);
  }

  const byDate = (a: OpenItem, b: OpenItem) =>
    compareIsoDates(a.deadline ?? "", b.deadline ?? "");

  return {
    overdue: overdue.sort(byDate),
    today: todayItems.sort(byDate),
    upcoming: upcoming.sort(byDate),
  };
}

function addDaysSafe(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (y === undefined || m === undefined || d === undefined) return iso;
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
}

export function citiesOnDate(trip: Trip, today: string) {
  return trip.cities
    .filter((c) => {
      if (!c.dateFrom) return false;
      const from = c.dateFrom;
      const to = c.dateTo ?? c.dateFrom;
      return compareIsoDates(from, today) <= 0 && compareIsoDates(today, to) <= 0;
    })
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function transportsOnDate(trip: Trip, today: string) {
  return trip.transports.filter((t) => t.date === today);
}
