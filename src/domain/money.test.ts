import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { createSampleTrip } from "../fixtures/sampleTrip";
import { formatMoneyWithApprox } from "./money";

describe("money", () => {
  it("shows approx when rate set", () => {
    const trip = createSampleTrip();
    trip.homeCurrency = "EUR";
    trip.fxForeignCurrency = "USD";
    trip.fxRate = 0.9;
    const line = formatMoneyWithApprox({ amount: 10, currency: "USD" }, trip);
    assert.match(line, /10 USD/);
    assert.match(line, /9 EUR/);
  });
});
