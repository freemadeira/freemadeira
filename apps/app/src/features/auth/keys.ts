/**
 * Keys that only look like Nostr keys, for the fake signer: stable for a
 * seed, in bech32's alphabet. Real keys come from nostr-tools once the
 * signer lands; nothing here is secret.
 */

import { seededRandom } from "../../lib/seeded-random.ts";

const BECH32 = "023456789acdefghjklmnpqrstuvwxyz";
const HEX = "0123456789abcdef";
const MODULUS = 2_147_483_647;

/** A seed string to a number, for the seeded draws. */
const hash = (seed: string) => {
  let value = 7;
  for (const char of seed) {
    value = (value * 131 + (char.codePointAt(0) ?? 0)) % MODULUS;
  }
  return value;
};

const fakeString = (alphabet: string, seed: string, length: number) => {
  const draw = seededRandom(hash(seed));
  return Array.from(
    { length },
    () => alphabet[Math.floor(draw() * alphabet.length)]
  ).join("");
};

/** "npub1…", "nsec1…", "ncryptsec1…": a prefix and `length` bech32 characters. */
export const fakeBech32 = (prefix: string, seed: string, length = 58) =>
  `${prefix}1${fakeString(BECH32, `${prefix}:${seed}`, length)}`;

/** A 64-character hex key, for nostrconnect:// links. */
export const fakeHex = (seed: string, length = 64) =>
  fakeString(HEX, seed, length);

const CHARS = "[02-9ac-hj-np-z]";
const NSEC = new RegExp(`^nsec1${CHARS}{58}$`, "u");
const NCRYPTSEC = new RegExp(`^ncryptsec1${CHARS}{50,}$`, "u");

export type PastedKey = "ncryptsec" | "nsec";

/** What a pasted key is, or `null` if it's neither. */
export const pastedKey = (value: string): PastedKey | null => {
  const key = value.trim().toLowerCase();
  if (NSEC.test(key)) {
    return "nsec";
  }
  if (NCRYPTSEC.test(key)) {
    return "ncryptsec";
  }
  return null;
};

/** Whether a pasted key is on its way to one: it starts like one. */
export const looksLikeKey = (value: string) => {
  const key = value.trim().toLowerCase();
  return (
    "nsec1".startsWith(key) ||
    "ncryptsec1".startsWith(key) ||
    key.startsWith("nsec1") ||
    key.startsWith("ncryptsec1")
  );
};

/** A NIP-46 bunker link: `bunker://<64 hex>?relay=…`. */
export const isBunker = (value: string) =>
  /^bunker:\/\/[0-9a-f]{64}(?:\?.+)?$/iu.test(value.trim());

/** The NIP-46 link a signer app scans to connect to this app. */
export const nostrConnectUri = (seed: string, relay: string, name: string) =>
  `nostrconnect://${fakeHex(seed)}?relay=${encodeURIComponent(relay)}&secret=${fakeHex(`${seed}:secret`, 16)}&name=${encodeURIComponent(name)}`;
