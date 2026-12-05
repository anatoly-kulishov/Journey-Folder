import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { createSampleTrip } from "../fixtures/sampleTrip";
import { selectOpenByToday, sortOpenItemsChrono } from "./openItems";

describe("open items / today", () => {
  it("sorts open before done and by deadline", () => {
    const trip = createSampleTrip();
    trip.openItems.push({
      id: "x",
      title: "Later",
      status: "open",
      priority: 0,
      deadline: "2027-06-20",
      sortOrder: 1,
    });
    trip.openItems.push({
      id: "y",
      title: "Done",
      status: "done",
      priority: 0,
      deadline: "2027-06-01",
      sortOrder: 2,
    });
    const sorted = sortOpenItemsChrono(trip.openItems);
    assert.equal(sorted[0]?.status, "open");
    assert.equal(sorted.at(-1)?.status, "done");
  });

  it("buckets overdue / today / upcoming", () => {
    const trip = createSampleTrip();
    const buckets = selectOpenByToday(trip, "2027-06-12", 3);
    assert.equal(buckets.today.length, 1);
    assert.equal(buckets.today[0]?.title.includes("заезда"), true);
  });
});
