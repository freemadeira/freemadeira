import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  fakeBech32,
  fakeHex,
  isBunker,
  looksLikeKey,
  nostrConnectUri,
  pastedKey,
} from "./keys.ts";

describe("fakeBech32", () => {
  it("is stable for a seed and differs between seeds", () => {
    assert.equal(fakeBech32("nsec", "leonor"), fakeBech32("nsec", "leonor"));
    assert.notEqual(fakeBech32("nsec", "leonor"), fakeBech32("nsec", "rui"));
  });

  it("makes keys of the real length", () => {
    assert.equal(fakeBech32("npub", "a").length, 63);
    assert.equal(fakeBech32("nsec", "a").length, 63);
  });
});

describe("pastedKey", () => {
  it("knows an nsec and an ncryptsec", () => {
    assert.equal(pastedKey(fakeBech32("nsec", "a")), "nsec");
    assert.equal(
      pastedKey(` ${fakeBech32("ncryptsec", "a", 152)} `),
      "ncryptsec"
    );
  });

  it("refuses an npub, a short key and letters bech32 leaves out", () => {
    assert.equal(pastedKey(fakeBech32("npub", "a")), null);
    assert.equal(pastedKey("nsec1abc"), null);
    assert.equal(pastedKey(`nsec1${"b".repeat(58)}`), null);
  });
});

describe("looksLikeKey", () => {
  it("accepts a key being typed", () => {
    assert.equal(looksLikeKey("ns"), true);
    assert.equal(looksLikeKey("ncrypt"), true);
    assert.equal(looksLikeKey("nsec1qq"), true);
  });

  it("refuses something else", () => {
    assert.equal(looksLikeKey("npub1"), false);
    assert.equal(looksLikeKey("hello"), false);
  });
});

describe("isBunker", () => {
  it("wants a bunker link with a hex key", () => {
    assert.equal(
      isBunker(`bunker://${fakeHex("a")}?relay=wss://r.example`),
      true
    );
    assert.equal(isBunker("bunker://nope"), false);
    assert.equal(isBunker(`nostrconnect://${fakeHex("a")}`), false);
  });
});

describe("nostrConnectUri", () => {
  it("carries the relay and the app's name, encoded", () => {
    const uri = nostrConnectUri("seed", "wss://relay.example", "FREE Madeira");
    assert.match(uri, /^nostrconnect:\/\/[0-9a-f]{64}\?/u);
    assert.match(uri, /relay=wss%3A%2F%2Frelay\.example/u);
    assert.match(uri, /name=FREE%20Madeira/u);
  });
});
