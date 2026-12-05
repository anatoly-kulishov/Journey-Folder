import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { fixtureTripFile } from "../fixtures/sampleTrip";
import { createMemoryTripStore } from "./tripStore";

describe("TripStore", () => {
  it("blocks stale writes", () => {
    const store = createMemoryTripStore(fixtureTripFile());
    const loaded = store.load();
    assert.equal(loaded.ok, true);
    if (!loaded.ok) return;
    const stamp = loaded.rawStamp;
    const ok = store.save(loaded.file, stamp);
    assert.equal(ok.ok, true);
    if (!ok.ok) return;
    const stale = store.save(loaded.file, stamp);
    assert.equal(stale.ok, false);
    if (!stale.ok) assert.equal(stale.reason, "stale");
  });
});
