import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ogPath } from "./path.ts";

describe("ogPath", () => {
  it("gives each page an image at its own path", () => {
    assert.equal(ogPath("/sobre"), "/og/sobre.jpg");
    assert.equal(
      ogPath("/en/education/info-diploma-bitcoin"),
      "/og/en/education/info-diploma-bitcoin.jpg"
    );
  });

  it("names the home pages", () => {
    assert.equal(ogPath("/"), "/og/index.jpg");
    assert.equal(ogPath("/en"), "/og/en.jpg");
    assert.equal(ogPath("/en/"), "/og/en.jpg");
  });
});
