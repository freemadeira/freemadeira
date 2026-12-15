/// <reference types="node" />

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  areaOf,
  boundsOf,
  fillPoints,
  pathContours,
  spansAt,
} from "./shape.ts";

const square = (x: number, y: number, side: number) =>
  `M${x} ${y}H${x + side}V${y + side}H${x}Z`;

describe("pathContours", () => {
  it("reads lines, H, V and Z into one closed polygon", () => {
    const [contour, ...rest] = pathContours(square(0, 0, 10));
    assert.equal(rest.length, 0);
    assert.deepEqual(contour, [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 10 },
      { x: 0, y: 10 },
    ]);
  });

  it("cuts curves into straight runs that end on the curve's end", () => {
    const [contour] = pathContours("M0 0C0 10 10 10 10 0Q5 -5 0 0Z");
    assert.ok(contour);
    assert.deepEqual(contour[10], { x: 10, y: 0 });
    assert.ok(contour.length > 10);
  });

  it("drops degenerate outlines", () => {
    assert.deepEqual(pathContours("M0 0L1 1Z"), []);
  });
});

describe("spansAt", () => {
  it("merges overlapping shapes into one run", () => {
    const shapes = [square(0, 0, 10), square(5, 0, 10)].map(pathContours);
    assert.deepEqual(spansAt(shapes, 5), [{ from: 0, to: 15 }]);
  });

  it("keeps apart shapes apart", () => {
    const shapes = [square(0, 0, 10), square(20, 0, 10)].map(pathContours);
    assert.deepEqual(spansAt(shapes, 5), [
      { from: 0, to: 10 },
      { from: 20, to: 30 },
    ]);
  });
});

describe("areaOf and boundsOf", () => {
  it("counts an overlap once", () => {
    const shapes = [square(0, 0, 10), square(5, 0, 10)].map(pathContours);
    assert.ok(Math.abs(areaOf(shapes) - 150) < 1);
    assert.deepEqual(boundsOf(shapes), {
      height: 10,
      left: 0,
      top: 0,
      width: 15,
    });
  });
});

describe("fillPoints", () => {
  const shapes = [square(0, 0, 10), square(20, 0, 10)].map(pathContours);

  it("returns exactly the count, every one inside a shape", () => {
    const points = fillPoints(shapes, 300, 1);
    assert.equal(points.length, 300);
    for (const { x, y } of points) {
      const inside = spansAt(shapes, y).some(
        (span) => x >= span.from && x <= span.to
      );
      assert.ok(inside, `${x},${y} is outside`);
    }
  });

  it("is the same for the same seed", () => {
    assert.deepEqual(fillPoints(shapes, 50, 4), fillPoints(shapes, 50, 4));
  });

  it("shares the points out by area", () => {
    const points = fillPoints(shapes, 400, 2);
    const left = points.filter(({ x }) => x < 15).length;
    assert.ok(Math.abs(left - 200) < 30, `${left} of 400 on the left`);
  });
});
