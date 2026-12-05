import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { intakeUrl } from "./intakeUrl";

describe("intakeUrl", () => {
  it("detects booking stay", () => {
    const h = intakeUrl(
      "https://www.booking.com/hotel/vn/test-yard.html?aid=1",
    );
    assert.equal(h.kind, "stay");
    assert.match(h.title.toLowerCase(), /test/);
  });

  it("detects maps place", () => {
    const h = intakeUrl("https://maps.app.goo.gl/abc123");
    assert.equal(h.kind, "place");
  });

  it("falls back to link without trapping", () => {
    const h = intakeUrl("https://example.com/obscure");
    assert.equal(h.kind, "link");
  });
});
