'use strict';

/** Curated palettes. terrain goes back (lighter) -> front (darker). */
const PALETTES = {
  midnight: {
    id: 'midnight',
    label: 'Midnight',
    sky: ['#04040f', '#0e0b2e', '#2b1d5c'],
    glow: '#8b5cf6',
    moon: '#f4f1ff',
    moonDark: '#1a1735',
    crater: '#c9c2ea',
    craterOpacity: 0.16,
    stars: '#f5f3ff',
    terrain: ['#231a47', '#140f2c', '#0a0819'],
    haze: '#8b5cf6',
    text: '#f4f1ff',
    accent: '#c4b5fd',
    meta: '#b9b3d6',
    grainOpacity: 0.07,
  },
  antique: {
    id: 'antique',
    label: 'Antique',
    sky: ['#e9dcc2', '#d8c3a0', '#b8935f'],
    glow: '#f3d9a4',
    moon: '#fffaf0',
    moonDark: '#b89a70',
    crater: '#8a6d47',
    craterOpacity: 0.2,
    stars: '#fff6e2',
    terrain: ['#9c7c53', '#6d5336', '#3a2a1a'],
    haze: '#f2d6a2',
    text: '#2b1d10',
    accent: '#6b3f18',
    meta: '#5b4530',
    grainOpacity: 0.09,
  },
  ember: {
    id: 'ember',
    label: 'Ember',
    sky: ['#120705', '#3a130d', '#7c2d16'],
    glow: '#fb923c',
    moon: '#ffe9d2',
    moonDark: '#3a1c12',
    crater: '#f6c6a8',
    craterOpacity: 0.18,
    stars: '#ffeede',
    terrain: ['#3d1a12', '#26100b', '#140806'],
    haze: '#fb923c',
    text: '#fff3e6',
    accent: '#fdba74',
    meta: '#e2bfa8',
    grainOpacity: 0.07,
  },
  aurora: {
    id: 'aurora',
    label: 'Aurora',
    sky: ['#031015', '#052c2c', '#0c4a3e'],
    glow: '#34d399',
    moon: '#eafff7',
    moonDark: '#0a2a24',
    crater: '#a7f3d0',
    craterOpacity: 0.16,
    stars: '#eafff7',
    terrain: ['#0e3b32', '#082822', '#041713'],
    haze: '#34d399',
    text: '#ecfdf5',
    accent: '#99f6e4',
    meta: '#a7d8cc',
    grainOpacity: 0.07,
  },
  ice: {
    id: 'ice',
    label: 'Ice',
    sky: ['#050b16', '#0b1e33', '#173c5c'],
    glow: '#38bdf8',
    moon: '#f0f9ff',
    moonDark: '#10283f',
    crater: '#bae6fd',
    craterOpacity: 0.16,
    stars: '#f0f9ff',
    terrain: ['#11314b', '#0a2135', '#05121f'],
    haze: '#38bdf8',
    text: '#f0f9ff',
    accent: '#7dd3fc',
    meta: '#a9c5da',
    grainOpacity: 0.07,
  },
  violet: {
    id: 'violet',
    label: 'Violet',
    sky: ['#0a0618', '#1b0f3b', '#3f1d78'],
    glow: '#a855f7',
    moon: '#f7ecff',
    moonDark: '#241443',
    crater: '#d8b4fe',
    craterOpacity: 0.16,
    stars: '#f7ecff',
    terrain: ['#2a1752', '#1a0d36', '#0e0620'],
    haze: '#a855f7',
    text: '#f8f0ff',
    accent: '#d8b4fe',
    meta: '#c3b0e0',
    grainOpacity: 0.07,
  },
  mono: {
    id: 'mono',
    label: 'Mono',
    sky: ['#0a0a0a', '#1a1a1a', '#333333'],
    glow: '#e5e5e5',
    moon: '#fafafa',
    moonDark: '#1f1f1f',
    crater: '#d4d4d4',
    craterOpacity: 0.16,
    stars: '#ffffff',
    terrain: ['#2c2c2c', '#1b1b1b', '#0d0d0d'],
    haze: '#a3a3a3',
    text: '#fafafa',
    accent: '#e5e5e5',
    meta: '#bfbfbf',
    grainOpacity: 0.07,
  },
};

const HEX = /^#[0-9a-fA-F]{6}$/;

// Per-palette presentation tweaks layered on top of the raw colors.
const OVERRIDES = {
  antique: { scrim: '#efe4cd', scrimOpacity: 0.96, starOpacity: 0.35 },
};

function listPalettes() {
  return Object.values(PALETTES).map((p) => ({
    id: p.id,
    label: p.label,
    sky: p.sky,
    accent: p.accent,
    glow: p.glow,
    dark: p.id !== 'antique',
  }));
}

function getPalette(name) {
  const key = String(name || '').trim().toLowerCase();
  const palette = PALETTES[key];
  if (!palette) {
    throw new Error(`unknown palette "${name}" — try one of: ${Object.keys(PALETTES).join(', ')}`);
  }
  return {
    ...palette,
    scrim: '#03030c',
    scrimOpacity: 0.6,
    starOpacity: 1,
    ...(OVERRIDES[palette.id] || {}),
  };
}

function hexToRgb(hex) {
  if (!HEX.test(hex)) throw new Error(`invalid hex color: ${hex}`);
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}

/** Blend two hex colors; t=0 -> a, t=1 -> b. */
function mix(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const k = Math.min(1, Math.max(0, t));
  const to = (v) => Math.round(v).toString(16).padStart(2, '0');
  return '#' + ca.map((v, i) => to(v + (cb[i] - v) * k)).join('');
}

module.exports = { PALETTES, listPalettes, getPalette, mix, hexToRgb };
