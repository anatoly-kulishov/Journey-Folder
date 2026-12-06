import { newId } from "./ids";
import type { CityStay, OpenItem, Place, Trip } from "./types";

/** Structure clone: cities/places/open templates; no dates, bookings, PNR, rates, free private text. */
export function cloneTripStructure(source: Trip, title: string): Trip {
  const cityIdMap = new Map<string, string>();
  const cities: CityStay[] = source.cities.map((c, i) => {
    const id = newId("city");
    cityIdMap.set(c.id, id);
    const places: Place[] = c.places.map((p) => ({
      id: newId("place"),
      title: p.title,
      tag: p.tag,
      area: p.area,
      // drop maps URLs that look like booking management; keep maps-style for template? Plan: places without booking URLs
      mapsUrl: p.tag === "link" ? undefined : p.mapsUrl,
    }));
    return {
      id,
      name: c.name,
      country: c.country,
      sortOrder: i,
      stays: [],
      places,
    };
  });

  const openItems: OpenItem[] = source.openItems.map((o, i) => ({
      id: newId("open"),
      title: o.title,
      status: "open" as const,
      priority: o.priority,
      stage: o.stage,
      cityStayId: o.cityStayId ? cityIdMap.get(o.cityStayId) : undefined,
      sortOrder: i,
    }));

  return {
    id: newId("trip"),
    title,
    lastModified: new Date().toISOString(),
    travelers: source.travelers.map((t) => ({
      id: newId("trav"),
      name: t.name,
    })),
    cities,
    openItems,
    transports: [],
    docRules: source.docRules.map((d) => ({
      id: newId("doc"),
      kind: d.kind,
      title: d.title,
      url: d.url,
    })),
    copyPins: [],
    appsNote: undefined,
    foodNote: undefined,
    homeCurrency: source.homeCurrency,
  };
}
