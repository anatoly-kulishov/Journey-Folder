import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { createSampleTrip } from "../fixtures/sampleTrip";
import {
  partnerHtmlContainsLeak,
  renderPartnerSnapshotHtml,
} from "./partnerSnapshot";

describe("partner snapshot", () => {
  it("includes next leg and address when opted in, hides secrets", () => {
    const trip = createSampleTrip();
    const html = renderPartnerSnapshotHtml(trip, {
      includeBookedStayAddress: true,
      exportedAt: "2027-06-10T15:30:00.000Z",
    });
    assert.match(html, /Северный/);
    assert.match(html, /Южный/);
    assert.match(html, /10:00/);
    assert.match(html, /12 Test Lane/);
    assert.match(html, /Снимок от/);
    assert.match(html, /Следующий переезд по снимку/);
    assert.doesNotMatch(html, /FAKEPNR99/);
    assert.doesNotMatch(html, /TEST-BOOKING-HIDDEN/);
    assert.doesNotMatch(html, /SECRET-PIN-VALUE/);
    assert.doesNotMatch(html, /\+10000000000/);
    assert.doesNotMatch(html, /Приватная заметка/);
    assert.equal(partnerHtmlContainsLeak(html, trip).length, 0);
  });

  it("omits address when not included", () => {
    const trip = createSampleTrip();
    for (const c of trip.cities) {
      for (const s of c.stays) {
        s.includeAddressInPartnerSnapshot = false;
      }
    }
    const html = renderPartnerSnapshotHtml(trip, {
      includeBookedStayAddress: false,
      exportedAt: "2027-06-10T15:30:00.000Z",
    });
    assert.doesNotMatch(html, /12 Test Lane/);
  });
});
