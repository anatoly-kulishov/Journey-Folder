import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { createSampleTrip } from "../fixtures/sampleTrip";
import { buildRouteBoard } from "./routeBoard";

describe("buildRouteBoard", () => {
  it("orders inbound leg before destination city", () => {
    const trip = createSampleTrip();
    const rows = buildRouteBoard(trip);
    const kinds = rows.map((r) =>
      r.kind === "city" ? `city:${r.title}` : `tr:${r.title}`,
    );
    assert.deepEqual(kinds, [
      "city:Северный",
      "tr:Северный → Южный",
      "city:Южный",
    ]);
  });
});
