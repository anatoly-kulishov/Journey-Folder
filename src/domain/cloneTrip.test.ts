import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { createSampleTrip } from "../fixtures/sampleTrip";
import { cloneTripStructure } from "./cloneTrip";

describe("cloneTripStructure", () => {
  it("issues new ids and drops bookings / dates / secrets", () => {
    const source = createSampleTrip();
    const clone = cloneTripStructure(source, "Clone");
    assert.notEqual(clone.id, source.id);
    assert.equal(clone.cities.length, source.cities.length);
    assert.equal(clone.transports.length, 0);
    assert.equal(clone.copyPins.length, 0);
    for (const c of clone.cities) {
      assert.equal(c.stays.length, 0);
      assert.equal(c.dateFrom, undefined);
    }
    assert.ok(clone.openItems.every((o) => o.status === "open"));
  });
});
