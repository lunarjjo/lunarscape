'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  SYNODIC_MONTH,
  REFERENCE_NEW_MOON_MS,
  phaseForDate,
  wrapPhase,
  moonInfo,
  litRegionPath,
} = require('../src/moon');

const DAY = 86400000;

test('reference instant is a new moon', () => {
  const p = phaseForDate(new Date(REFERENCE_NEW_MOON_MS));
  assert.ok(p < 0.01 || p > 0.99, `expected new moon, got ${p}`);
});

test('half a synodic month after reference is full', () => {
  const p = phaseForDate(new Date(REFERENCE_NEW_MOON_MS + (SYNODIC_MONTH / 2) * DAY));
  assert.ok(Math.abs(p - 0.5) < 0.01, `got ${p}`);
});

test('quarter points and periodicity', () => {
  const base = REFERENCE_NEW_MOON_MS;
  const q1 = phaseForDate(new Date(base + (SYNODIC_MONTH / 4) * DAY));
  const q3 = phaseForDate(new Date(base + SYNODIC_MONTH * 0.75 * DAY));
  assert.ok(Math.abs(q1 - 0.25) < 0.01, `q1 ${q1}`);
  assert.ok(Math.abs(q3 - 0.75) < 0.01, `q3 ${q3}`);
  const later = phaseForDate(new Date(base + SYNODIC_MONTH * 12 * DAY));
  assert.ok(later < 0.01 || later > 0.99, `later ${later}`);
});

test('phaseForDate accepts timestamps and rejects garbage', () => {
  const p = phaseForDate(REFERENCE_NEW_MOON_MS);
  assert.ok(p < 0.01 || p > 0.99);
  assert.throws(() => phaseForDate('not a date'), /valid Date/);
});

test('wrapPhase normalizes any number', () => {
  assert.equal(wrapPhase(1.25), 0.25);
  assert.equal(wrapPhase(-0.25), 0.75);
  assert.equal(wrapPhase(0), 0);
  assert.equal(wrapPhase('nope'), 0);
  assert.equal(wrapPhase(2), 0);
});

test('illumination curve, waxing flag and names', () => {
  assert.equal(moonInfo(0).percent, 0);
  assert.equal(moonInfo(0.25).percent, 50);
  assert.equal(moonInfo(0.5).percent, 100);
  assert.equal(moonInfo(0.75).percent, 50);
  assert.equal(moonInfo(0.2).waxing, true);
  assert.equal(moonInfo(0.7).waxing, false);
  assert.equal(moonInfo(0).name, 'new moon');
  assert.equal(moonInfo(0.12).name, 'waxing crescent');
  assert.equal(moonInfo(0.25).name, 'first quarter');
  assert.equal(moonInfo(0.38).name, 'waxing gibbous');
  assert.equal(moonInfo(0.5).name, 'full moon');
  assert.equal(moonInfo(0.62).name, 'waning gibbous');
  assert.equal(moonInfo(0.75).name, 'last quarter');
  assert.equal(moonInfo(0.88).name, 'waning crescent');
  // illumination is symmetric around full moon
  assert.ok(Math.abs(moonInfo(0.3).illumination - moonInfo(0.7).illumination) < 1e-9);
});

test('lit region paths are well formed at the cardinal phases', () => {
  for (const p of [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875]) {
    const d = litRegionPath(100, p);
    assert.match(d, /^M 0 -100 A 100 100 0 0 [01] 0 100 A /);
    assert.ok(d.endsWith('Z'));
  }
  // new moon: lit right arc + ellipse equal to the right limb (zero area)
  assert.equal(litRegionPath(100, 0), 'M 0 -100 A 100 100 0 0 1 0 100 A 100.00 100 0 0 0 0 -100 Z');
  // full moon: left limb + ellipse equal to the right limb (whole disc)
  assert.equal(litRegionPath(100, 0.5), 'M 0 -100 A 100 100 0 0 0 0 100 A 100.00 100 0 0 0 0 -100 Z');
  // quarter phases: terminator collapses to a straight vertical line
  // (sweep flag is irrelevant for a zero-width arc)
  assert.match(litRegionPath(100, 0.25), /A 0\.00 100 0 0 [01] 0 -100 Z$/);
  assert.match(litRegionPath(100, 0.75), /A 0\.00 100 0 0 [01] 0 -100 Z$/);
  // gibbous vs crescent terminator sweeps are mirrored
  assert.notEqual(litRegionPath(100, 0.375), litRegionPath(100, 0.625));
});
