// A tiny seeded random generator (mulberry32) so the same day always has the same
// weather and the same seed always stages the same screenshot.

export function makeRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A stable seed for a given day number, so weather never changes between reloads. */
export function daySeed(day) {
  return 0x9e3779b9 ^ (day * 2654435761);
}
