// random.js — a tiny seeded RNG (mulberry32) so rain, lightning and
// decorative details are reproducible from a seed. Visuals only: no puzzle
// outcome ever depends on randomness.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Deterministic pick from an array with a seeded RNG.
export function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}
