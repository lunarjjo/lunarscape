'use strict';

/** Synodic month in days (new moon to new moon). */
const SYNODIC_MONTH = 29.530588853;
/** Reference new moon: 2000-01-06 18:14 UTC. */
const REFERENCE_NEW_MOON_MS = Date.UTC(2000, 0, 6, 18, 14);

/**
 * Lunar phase for an instant as a fraction in [0, 1):
 * 0 = new moon, 0.25 = first quarter, 0.5 = full moon, 0.75 = last quarter.
 * A single synodic-month linear model — accurate to about a day, plenty for art.
 */
function phaseForDate(date) {
  const ms = date instanceof Date ? date.getTime() : new Date(date).getTime();
  if (!Number.isFinite(ms)) throw new TypeError('phaseForDate needs a valid Date');
  const days = (ms - REFERENCE_NEW_MOON_MS) / 86400000;
  let phase = (days / SYNODIC_MONTH) % 1;
  if (phase < 0) phase += 1;
  return phase;
}

function wrapPhase(phase) {
  const p = Number(phase);
  if (!Number.isFinite(p)) return 0;
  return ((p % 1) + 1) % 1;
}

/** Human-friendly facts for a phase fraction. */
function moonInfo(phase) {
  const p = wrapPhase(phase);
  const illumination = (1 - Math.cos(2 * Math.PI * p)) / 2;
  const waxing = p < 0.5;
  const buckets = [
    [0.022, 'new moon'],
    [0.20, 'waxing crescent'],
    [0.30, 'first quarter'],
    [0.44, 'waxing gibbous'],
    [0.56, 'full moon'],
    [0.70, 'waning gibbous'],
    [0.80, 'last quarter'],
    [0.978, 'waning crescent'],
    [1.01, 'new moon'],
  ];
  let name = 'new moon';
  for (const [edge, label] of buckets) {
    if (p < edge) {
      name = label;
      break;
    }
  }
  return {
    phase: p,
    illumination,
    percent: Math.round(illumination * 100),
    waxing,
    name,
  };
}

/**
 * SVG path for the illuminated part of a disc centered at 0,0 with radius r.
 * Waxing phases are lit on the right, waning phases on the left.
 * The terminator is the projected ellipse with semi-minor axis r*|cos(2*pi*p)|.
 */
function litRegionPath(r, phase) {
  const p = wrapPhase(phase);
  const theta = 2 * Math.PI * p;
  const cos = Math.cos(theta);
  const rx = Math.max(0.0001, Math.abs(cos) * r);
  const waxing = p < 0.5;
  const outerSweep = waxing ? 1 : 0;
  const innerSweep = waxing ? (cos < 0 ? 1 : 0) : (cos > 0 ? 1 : 0);
  return [
    `M 0 ${-r}`,
    `A ${r} ${r} 0 0 ${outerSweep} 0 ${r}`,
    `A ${rx.toFixed(2)} ${r} 0 0 ${innerSweep} 0 ${-r}`,
    'Z',
  ].join(' ');
}

module.exports = { SYNODIC_MONTH, REFERENCE_NEW_MOON_MS, phaseForDate, wrapPhase, moonInfo, litRegionPath };
