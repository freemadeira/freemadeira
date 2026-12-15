/// <reference types="node" />

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { heatColor, rgbOf } from "./heat.ts";

const RAMP = [
  { at: 0, ...rgbOf("#000000") },
  { at: 0.5, ...rgbOf("#ff0000") },
  { at: 1, ...rgbOf("#ffffff") },
];

describe("heatColor", () => {
  it("holds the first stop below the ramp", () => {
    assert.deepEqual(heatColor(RAMP, -0.2), rgbOf("#000000"));
  });

  it("lands on a stop exactly", () => {
    assert.deepEqual(heatColor(RAMP, 0.5), rgbOf("#ff0000"));
  });

  it("blends between the stops either side", () => {
    const { b, g, r } = heatColor(RAMP, 0.75);
    assert.equal(r, 1);
    assert.equal(g, 0.5);
    assert.equal(b, 0.5);
  });

  it("holds the last stop above the ramp", () => {
    assert.deepEqual(heatColor(RAMP, 1.4), rgbOf("#ffffff"));
  });
});
