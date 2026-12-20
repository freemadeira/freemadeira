import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { preferredLocale } from "./index.ts";

describe("preferredLocale", () => {
  it("matches regional variants on the language", () => {
    assert.equal(preferredLocale("pt-PT,pt;q=0.9,en;q=0.8"), "pt");
    assert.equal(preferredLocale("pt-BR"), "pt");
    assert.equal(preferredLocale("en-GB,en;q=0.9", "pt"), "en");
  });

  it("follows the weights, not the order", () => {
    assert.equal(preferredLocale("en;q=0.5,pt;q=0.8", "en"), "pt");
    assert.equal(preferredLocale("pt;q=0.4,EN-us", "pt"), "en");
  });

  it("skips languages it doesn't have for the next one it does", () => {
    assert.equal(preferredLocale("de-DE,de;q=0.9,pt;q=0.5", "en"), "pt");
  });

  it("falls back when nothing matches, or there is no header", () => {
    assert.equal(preferredLocale("de,fr;q=0.8", "en"), "en");
    assert.equal(preferredLocale("pt;q=0", "en"), "en");
    assert.equal(preferredLocale("*", "en"), "en");
    assert.equal(preferredLocale(null, "en"), "en");
    assert.equal(preferredLocale(""), "pt");
  });
});
