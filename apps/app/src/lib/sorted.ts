/**
 * A sorted copy of `items`, as `toSorted` would return. Hermes, the app's
 * JavaScript engine, has no `Array#toSorted` yet: calling it fails at launch.
 */
export const sorted = <T>(
  items: readonly T[],
  compare: (left: T, right: T) => number
): T[] =>
  // oxlint-disable-next-line unicorn/no-array-sort -- sorts a fresh copy, as toSorted would
  [...items].sort(compare);
