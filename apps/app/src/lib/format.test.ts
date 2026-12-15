import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  ago,
  duration,
  eurToSats,
  middleEllipsis,
  satsToEur,
} from "./format.ts";

describe("duration", () => {
  it("keeps short ones in minutes", () => {
    assert.equal(duration(45), "45 min");
  });
  it("shows hours and minutes", () => {
    assert.equal(duration(90), "1 h 30");
    assert.equal(duration(65), "1 h 05");
  });
  it("drops zero minutes", () => {
    assert.equal(duration(600), "10 h");
  });
});

describe("ago", () => {
  const now = Date.parse("2026-12-15T12:00:00Z");
  it("says now under a minute", () => {
    assert.equal(ago("2026-12-15T11:59:30Z", "en", now), "now");
    assert.equal(ago("2026-12-15T11:59:30Z", "pt", now), "agora");
  });
  it("counts minutes, hours and days", () => {
    assert.equal(ago("2026-12-15T11:55:00Z", "en", now), "5 min");
    assert.equal(ago("2026-12-15T09:00:00Z", "en", now), "3 h");
    assert.equal(ago("2026-12-13T12:00:00Z", "en", now), "2 d");
  });
});

describe("sats and euros", () => {
  it("converts both ways at a rate", () => {
    assert.equal(satsToEur(100_000, 90_000), 90);
    assert.equal(eurToSats(90, 90_000), 100_000);
  });
});

describe("middleEllipsis", () => {
  it("keeps short values whole", () => {
    assert.equal(middleEllipsis("npub1abc"), "npub1abc");
  });
  it("shortens long ones in the middle", () => {
    assert.equal(
      middleEllipsis("abcdefghijklmnopqrstuvwxyz", 4, 3),
      "abcd…xyz"
    );
  });
});
