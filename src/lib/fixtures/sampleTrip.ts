import { newId } from "$lib/domain/trip/ids";
import type { Trip, TripFile } from "$lib/domain/trip/types";

/**
 * Fictional demo trip for road proof / bakeoff.
 * Neutral geography - not tied to any real country.
 */
export function createSampleTrip(now = new Date()): Trip {
  const cityNorth = newId("city");
  const citySouth = newId("city");
  const stayId = newId("stay");
  const legId = newId("tr");
  const openId = newId("open");

  return {
    id: newId("trip"),
    title: "Демо · Север → Юг",
    dateFrom: "2027-06-10",
    dateTo: "2027-06-16",
    lastModified: now.toISOString(),
    homeCurrency: "EUR",
    travelers: [
      { id: newId("trav"), name: "Alex" },
      { id: newId("trav"), name: "Sam" },
    ],
    cities: [
      {
        id: cityNorth,
        name: "Северный",
        country: "Demo",
        dateFrom: "2027-06-10",
        dateTo: "2027-06-13",
        weatherNote: "Пример: сухо и тепло",
        sortOrder: 0,
        stays: [],
        places: [
          {
            id: newId("place"),
            title: "Набережная",
            tag: "sight",
            mapsUrl: "https://maps.app.goo.gl/exampleHarbor",
          },
        ],
      },
      {
        id: citySouth,
        name: "Южный",
        country: "Demo",
        dateFrom: "2027-06-13",
        dateTo: "2027-06-16",
        sortOrder: 1,
        stays: [
          {
            id: stayId,
            title: "Sample Lodge",
            status: "booked",
            dateFrom: "2027-06-13",
            dateTo: "2027-06-16",
            address: "12 Test Lane, Southtown",
            includeAddressInPartnerSnapshot: true,
            bookingRef: "TEST-BOOKING-HIDDEN",
            phone: "+10000000000",
            url: "https://example.com/hotel/sample-lodge",
            notes: "Приватная заметка: не в снимок",
            priceHint: { amount: 180, currency: "EUR" },
          },
        ],
        places: [],
      },
    ],
    transports: [
      {
        id: legId,
        kind: "train",
        title: "Северный → Южный",
        fromLabel: "Северный",
        toLabel: "Южный",
        date: "2027-06-13",
        time: "10:00",
        status: "booked",
        fromCityId: cityNorth,
        toCityId: citySouth,
        pnr: "FAKEPNR99",
      },
    ],
    openItems: [
      {
        id: openId,
        title: "Подтвердить время заезда",
        status: "open",
        priority: 1,
        deadline: "2027-06-12",
        cityStayId: citySouth,
        sortOrder: 0,
      },
    ],
    docRules: [],
    copyPins: [
      {
        id: newId("pin"),
        label: "Тестовый секрет",
        value: "SECRET-PIN-VALUE",
      },
    ],
  };
}

export function fixtureTripFile(now = new Date()): TripFile {
  const trip = createSampleTrip(now);
  return {
    version: 1,
    trips: [trip],
    activeTripId: trip.id,
    storageStamp: now.getTime(),
  };
}
