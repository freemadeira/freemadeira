/// <reference types="node" />

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  grainGlowAt,
  grainPositionAt,
  makeGrains,
  settledAt,
} from "./grains.ts";
import { spansAt } from "./shape.ts";
import type { Point } from "./shape.ts";
import { ISLAND_SHAPES, LOCKUP_SHAPES, splashStage } from "./stage.ts";
import type { Placement } from "./stage.ts";
import { ASSEMBLED_MS, RELEASE } from "./timeline.ts";

const stage = splashStage(412, 915);
const grains = makeGrains(stage, 600, 7);
const grain = grains[0] ?? assert.fail("no grains");

/** Back from the screen into the artwork's own units. */
const unplace = ({ x, y }: Point, placement: Placement): Point => ({
  x: (x - placement.left) / placement.scale,
  y: (y - placement.top) / placement.scale,
});

/** Grain jitters by up to half a grid cell, so a dot may sit just past an edge: this many artwork units. */
const EDGE = 3;

/** Inside, or within `EDGE` of the inside. */
const near = (shapes: typeof ISLAND_SHAPES, { x, y }: Point) =>
  [y - EDGE, y, y + EDGE].some((row) =>
    spansAt(shapes, row).some(
      (span) => x >= span.from - EDGE && x <= span.to + EDGE
    )
  );

const close = (a: Point, b: Point) =>
  Math.abs(a.x - b.x) < 1e-6 && Math.abs(a.y - b.y) < 1e-6;

describe("makeGrains", () => {
  it("makes the count asked for, the same for the same seed", () => {
    assert.equal(grains.length, 600);
    assert.deepEqual(makeGrains(stage, 600, 7), grains);
  });

  it("seats every grain in the islands and lands it in the lockup", () => {
    for (const each of grains) {
      assert.ok(near(ISLAND_SHAPES, unplace(each.seat, stage.islands)));
      assert.ok(near(LOCKUP_SHAPES, unplace(each.to, stage.lockup)));
    }
  });

  it("lets the west leave first", () => {
    const first = grains.toSorted((a, b) => a.releaseAt - b.releaseAt);
    const early = first.slice(0, 60);
    const late = first.slice(-60);
    const meanX = (list: typeof grains) =>
      list.reduce((sum, each) => sum + each.seat.x, 0) / list.length;
    assert.ok(meanX(early) < meanX(late));
    assert.ok((first[0]?.releaseAt ?? 0) >= RELEASE.from);
  });

  it("settles every grain before the lockup is whole", () => {
    assert.ok(settledAt(grains) <= ASSEMBLED_MS);
  });
});

describe("grainPositionAt", () => {
  it("sits in its seat once formed", () => {
    const at = grainPositionAt(
      grain,
      grain.formAt + grain.formMs,
      stage.centre
    );
    assert.ok(close(at, grain.seat));
  });

  it("rests in its place once landed", () => {
    const at = grainPositionAt(
      grain,
      grain.releaseAt + grain.landMs,
      stage.centre
    );
    assert.ok(close(at, grain.to));
  });

  it("starts out in the dust, away from its seat", () => {
    const at = grainPositionAt(grain, 0, stage.centre);
    const fromCentre = Math.hypot(at.x - stage.centre.x, at.y - stage.centre.y);
    assert.ok(Math.abs(fromCentre - grain.dustRadius) < 1e-6);
  });
});

describe("grainGlowAt", () => {
  it("is unseen on the first frame and hottest once landed", () => {
    assert.equal(grainGlowAt(grain, 0).alpha, 0);
    const landed = grainGlowAt(grain, grain.releaseAt + grain.landMs);
    assert.equal(landed.heat, 1);
  });

  it("is gone once the crisp lockup has taken over", () => {
    assert.equal(grainGlowAt(grain, ASSEMBLED_MS).alpha, 0);
  });
});
