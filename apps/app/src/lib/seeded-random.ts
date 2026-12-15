/** Park–Miller: a tiny, good-enough PRNG, so a seeded layout is the same every time it plays. */
const MODULUS = 2_147_483_647;
const MULTIPLIER = 48_271;

/** Draws in [0, 1), the same sequence for the same seed. */
export const seededRandom = (seed: number) => {
  const state = { value: (Math.abs(Math.round(seed)) % (MODULUS - 1)) + 1 };
  return () => {
    state.value = (state.value * MULTIPLIER) % MODULUS;
    return (state.value - 1) / (MODULUS - 1);
  };
};

export const between = (draw: () => number, low: number, high: number) =>
  low + (high - low) * draw();
