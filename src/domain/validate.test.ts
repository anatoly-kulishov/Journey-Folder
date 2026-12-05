import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { fixtureTripFile } from "../fixtures/sampleTrip";
import { validateTripFile } from "./validate";

describe("validateTripFile", () => {
  it("accepts fixture", () => {
    const result = validateTripFile(fixtureTripFile());
    assert.equal(result.ok, true);
  });

  it("rejects unknown version without wiping semantics", () => {
    const result = validateTripFile({ version: 99, trips: [] });
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.match(result.errors[0] ?? "", /версия/i);
    }
  });

  it("rejects garbage", () => {
    const result = validateTripFile("nope");
    assert.equal(result.ok, false);
  });
});
