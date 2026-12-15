/// <reference types="node" />

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  ASSEMBLED_MS,
  CALM_IN_MS,
  EXIT,
  EXIT_MS,
  grainLeftAt,
  HOLD_MS,
  ISLANDS_MS,
  lockupAt,
  RELEASE,
  SOLID,
  splashCanLeave,
  splashExitAt,
} from "./timeline.ts";

describe("the timeline", () => {
  it("has every grain in the islands before any leaves", () => {
    assert.ok(ISLANDS_MS <= RELEASE.from);
  });

  it("finishes the whole run in about three seconds", () => {
    assert.ok(ASSEMBLED_MS + HOLD_MS + EXIT_MS <= 3000);
  });
});

describe("splashCanLeave", () => {
  it("waits for the app to be ready", () => {
    assert.equal(
      splashCanLeave({ calm: false, elapsed: 10_000, ready: false }),
      false
    );
  });

  it("waits for the lockup to hold", () => {
    const earliest = ASSEMBLED_MS + HOLD_MS;
    assert.equal(
      splashCanLeave({ calm: false, elapsed: earliest - 1, ready: true }),
      false
    );
    assert.equal(
      splashCanLeave({ calm: false, elapsed: earliest, ready: true }),
      true
    );
  });

  it("leaves sooner when calm", () => {
    assert.equal(
      splashCanLeave({
        calm: true,
        elapsed: CALM_IN_MS + HOLD_MS,
        ready: true,
      }),
      true
    );
  });
});

describe("splashExitAt", () => {
  it("covers everything until it leaves", () => {
    assert.deepEqual(splashExitAt(5000, null), {
      content: 1,
      cover: 1,
      done: false,
    });
  });

  it("fades the content first, then lifts the cover", () => {
    const leftAt = 2000;
    const dark = splashExitAt(leftAt + EXIT.fadeMs + EXIT.darkMs / 2, leftAt);
    assert.equal(dark.content, 0);
    assert.equal(dark.cover, 1);
    const end = splashExitAt(leftAt + EXIT_MS, leftAt);
    assert.deepEqual(end, { content: 0, cover: 0, done: true });
  });
});

describe("lockupAt", () => {
  it("shows the crisp lockup as the grain leaves", () => {
    const at = SOLID.at + SOLID.ms / 2;
    assert.equal(lockupAt(at, false).lockup + grainLeftAt(at), 1);
  });

  it("calms the glow after its peak", () => {
    const peak = lockupAt(ASSEMBLED_MS, false).glow;
    const rest = lockupAt(ASSEMBLED_MS + SOLID.glowMs, false).glow;
    assert.equal(peak, 1);
    assert.ok(rest < peak && rest > 0);
  });

  it("fades straight in when calm", () => {
    assert.equal(lockupAt(0, true).lockup, 0);
    assert.equal(lockupAt(CALM_IN_MS, true).lockup, 1);
  });
});
