/// <reference types="node" />

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mergeThread, newestFirst, threadItems } from "./thread.ts";
import type { ThreadEntry } from "./thread.ts";

const entry = (key: string, at: string, fromMe: boolean): ThreadEntry => ({
  at,
  fromMe,
  key,
  pending: false,
  text: key,
});

const dayOf = (iso: string) => iso.slice(0, 10);

describe("threadItems", () => {
  it("is empty without messages", () => {
    assert.deepEqual(threadItems([], dayOf), []);
  });

  it("puts a day label before the first message of each day", () => {
    const items = threadItems(
      [
        entry("a", "2026-12-14T10:00:00Z", false),
        entry("b", "2026-12-15T09:00:00Z", false),
      ],
      dayOf
    );
    assert.deepEqual(
      items.map((item) => item.key),
      ["day-2026-12-14", "a", "day-2026-12-15", "b"]
    );
  });

  it("marks where each run from one sender starts and ends", () => {
    const items = threadItems(
      [
        entry("a", "2026-12-15T10:00:00Z", false),
        entry("b", "2026-12-15T10:01:00Z", false),
        entry("c", "2026-12-15T10:02:00Z", true),
      ],
      dayOf
    ).filter((item) => item.kind === "message");
    assert.deepEqual(
      items.map((item) => [item.key, item.first, item.last]),
      [
        ["a", true, false],
        ["b", false, true],
        ["c", true, true],
      ]
    );
  });

  it("starts a new run on a new day, even from the same sender", () => {
    const items = threadItems(
      [
        entry("a", "2026-12-14T23:00:00Z", true),
        entry("b", "2026-12-15T08:00:00Z", true),
      ],
      dayOf
    ).filter((item) => item.kind === "message");
    assert.deepEqual(
      items.map((item) => [item.key, item.first, item.last]),
      [
        ["a", true, true],
        ["b", true, true],
      ]
    );
  });
});

describe("mergeThread", () => {
  const thread = [
    { at: "2026-12-15T10:00:00Z", fromMe: false, id: "m1", text: "Hi" },
  ];

  it("follows the thread with drafts still on their way", () => {
    const entries = mergeThread(thread, [
      { at: "2026-12-15T10:05:00Z", id: "local-1", text: "Hello" },
    ]);
    assert.deepEqual(
      entries.map((each) => [each.key, each.pending]),
      [
        ["m1", false],
        ["local-1", true],
      ]
    );
  });

  it("keeps a sent draft's key once the thread has it", () => {
    const entries = mergeThread(
      [
        ...thread,
        { at: "2026-12-15T10:05:01Z", fromMe: true, id: "m2", text: "Hello" },
      ],
      [
        {
          at: "2026-12-15T10:05:00Z",
          id: "local-1",
          sentId: "m2",
          text: "Hello",
        },
      ]
    );
    assert.deepEqual(
      entries.map((each) => [each.key, each.pending]),
      [
        ["m1", false],
        ["local-1", false],
      ]
    );
  });
});

describe("newestFirst", () => {
  it("reverses without touching the original", () => {
    const items = [1, 2, 3];
    assert.deepEqual(newestFirst(items), [3, 2, 1]);
    assert.deepEqual(items, [1, 2, 3]);
  });
});
