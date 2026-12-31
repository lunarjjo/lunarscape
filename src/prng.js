'use strict';

/** Deterministic 32-bit string hash (FNV-1a + final avalanche). */
function hashString(input) {
  const str = String(input);
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/**
 * Create a seeded PRNG (mulberry32). Same seed string/number -> same stream.
 * Helpers: range, int, pick, chance, fork (independent sub-stream per label).
 */
function createRng(seed) {
  const seedKey = typeof seed === 'number' && Number.isFinite(seed) ? String(seed) : String(seed);
  let state = hashString(seedKey);
  if (state === 0) state = 0x9e3779b9;

  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.range = (min, max) => min + (max - min) * next();
  next.int = (min, max) => Math.floor(next.range(min, max + 1));
  next.pick = (items) => items[Math.floor(next() * items.length) % items.length];
  next.chance = (p) => next() < p;
  /** Independent sub-stream: the label plus the parent seed, not the call order. */
  next.fork = (label) => createRng(`${seedKey}#${label}`);
  return next;
}

module.exports = { hashString, createRng };
