'use strict';

const { createRng, hashString } = require('./prng');
const { getPalette, mix } = require('./palette');
const { phaseForDate, wrapPhase, moonInfo, litRegionPath } = require('./moon');

const ASPECTS = {
  poster: { width: 800, height: 1200, label: 'Poster 2:3' },
  wallpaper: { width: 1280, height: 720, label: 'Wallpaper 16:9' },
  story: { width: 720, height: 1280, label: 'Story 9:16' },
  square: { width: 1000, height: 1000, label: 'Square 1:1' },
};

const SERIF = "'Iowan Old Style','Palatino Linotype','URW Palladio L','Book Antiqua',Georgia,'DejaVu Serif',serif";
const MONO = "'JetBrains Mono','DM Mono',ui-monospace,'SFMono-Regular',Menlo,'DejaVu Sans Mono',monospace";

/** Round to 1 decimal so generated SVG stays compact and byte-stable. */
function f(v) {
  return String(Math.round(v * 10) / 10);
}

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function pad(n, width) {
  return String(n).padStart(width, '0');
}

function fmtDate(date) {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1, 2)}-${pad(date.getUTCDate(), 2)}`;
}

/** Word-wrap a phrase into poster lines, truncating with an ellipsis past maxLines. */
function wrapTitle(text, maxChars, maxLines = 4) {
  const words = String(text).replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  let cur = '';
  for (const word of words) {
    let w = word;
    while (w.length > maxChars) {
      if (cur) {
        lines.push(cur);
        cur = '';
      }
      lines.push(w.slice(0, maxChars));
      w = w.slice(maxChars);
    }
    if (!w) continue;
    const cand = cur ? `${cur} ${w}` : w;
    if (cand.length <= maxChars) cur = cand;
    else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    const trimmed = lines.slice(0, maxLines);
    trimmed[maxLines - 1] = trimmed[maxLines - 1].slice(0, Math.max(1, maxChars - 1)).trimEnd() + '…';
    return trimmed;
  }
  return lines;
}

/** 1D midpoint-displacement ridge: deterministic fractal horizon. */
function ridgePoints(rng, width, baseY, amplitude, depth = 6) {
  let pts = [
    { x: 0, y: baseY + rng.range(-amplitude, amplitude) },
    { x: width, y: baseY + rng.range(-amplitude, amplitude) },
  ];
  let amp = amplitude;
  for (let d = 0; d < depth; d++) {
    const next = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      next.push(a);
      next.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + rng.range(-amp, amp) });
    }
    next.push(pts[pts.length - 1]);
    pts = next;
    amp *= 0.52;
  }
  return pts;
}

function ridgePath(pts, width, height) {
  let d = `M ${f(pts[0].x)} ${f(pts[0].y)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i].x + pts[i + 1].x) / 2;
    const my = (pts[i].y + pts[i + 1].y) / 2;
    d += ` Q ${f(pts[i].x)} ${f(pts[i].y)} ${f(mx)} ${f(my)}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${f(last.x)} ${f(last.y)} L ${f(width)} ${f(height)} L 0 ${f(height)} Z`;
  return d;
}

function buildTerrain(rng, width, height, horizon, palette) {
  const span = height - horizon;
  const layers = 3;
  const offsets = [0.015, 0.19, 0.37];
  const amps = [0.155, 0.105, 0.065];
  let svg = '';
  for (let i = 0; i < layers; i++) {
    const lrng = rng.fork(`layer-${i}`);
    const baseY = horizon + span * offsets[i];
    const amp = span * amps[i] * lrng.range(0.85, 1.2);
    const pts = ridgePoints(lrng, width, baseY, amp, 6);
    const d = ridgePath(pts, width, height);
    const color = palette.terrain[Math.min(i, palette.terrain.length - 1)];
    svg += `<path d="${d}" fill="${color}"/>`;
    if (i === 0) {
      svg += `<path d="${d}" fill="none" stroke="${palette.haze}" stroke-opacity="0.14" stroke-width="1"/>`;
    }
  }
  return svg;
}

function buildStars(rng, width, horizon, palette, animate) {
  const count = Math.round(Math.min(240, Math.max(55, (width * horizon) / 5200)));
  const starMul = palette.starOpacity ?? 1;
  let svg = '';
  for (let i = 0; i < count; i++) {
    const x = rng.range(0, width);
    const y = rng.range(0, horizon * 0.94);
    const bright = rng.chance(0.1);
    const r = bright ? rng.range(1.4, 2.1) : rng.range(0.35, 1.1);
    const o = (bright ? rng.range(0.75, 1) : rng.range(0.22, 0.85)) * starMul;
    const twinkle = animate && rng.chance(0.45);
    const delay = rng.range(0, 6);
    if (twinkle) {
      svg += `<circle class="ls-tw" cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${palette.stars}" opacity="${o.toFixed(2)}" style="--ls-o:${o.toFixed(2)};animation-delay:-${delay.toFixed(2)}s"/>`;
    } else {
      svg += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${palette.stars}" opacity="${o.toFixed(2)}"/>`;
    }
    if (bright && rng.chance(0.5)) {
      const len = r * 4.2;
      svg += `<path d="M ${f(x - len)} ${f(y)} L ${f(x + len)} ${f(y)} M ${f(x)} ${f(y - len)} L ${f(x)} ${f(y + len)}" stroke="${palette.stars}" stroke-opacity="${(0.45 * starMul).toFixed(2)}" stroke-width="0.7"/>`;
    }
  }
  if (rng.chance(0.6)) {
    const sx = rng.range(width * 0.15, width * 0.82);
    const sy = rng.range(horizon * 0.1, horizon * 0.42);
    const len = rng.range(width * 0.1, width * 0.18);
    const dy = len * rng.range(0.3, 0.5);
    svg += `<line x1="${f(sx)}" y1="${f(sy)}" x2="${f(sx + len)}" y2="${f(sy + dy)}" stroke="${palette.stars}" stroke-opacity="${(0.55 * starMul).toFixed(2)}" stroke-width="1.1" stroke-linecap="round"/>`;
    svg += `<circle cx="${f(sx)}" cy="${f(sy)}" r="1.6" fill="${palette.stars}" opacity="${(0.85 * starMul).toFixed(2)}"/>`;
  }
  return svg;
}

function buildMoon(rng, cx, cy, R, palette, phase, info, animate, uid) {
  const moonTop = mix(palette.moon, '#ffffff', 0.18);
  const moonEdge = mix(palette.moon, palette.glow, 0.22);
  let craters = '';
  const craterCount = rng.int(5, 8);
  for (let i = 0; i < craterCount; i++) {
    const ang = rng.range(0, Math.PI * 2);
    const dist = Math.sqrt(rng()) * R * 0.7;
    const cxx = Math.cos(ang) * dist;
    const cyy = Math.sin(ang) * dist;
    const cr = rng.range(R * 0.045, R * 0.155);
    craters += `<circle cx="${f(cxx)}" cy="${f(cyy)}" r="${f(cr)}" fill="${palette.moonDark}" opacity="${(palette.craterOpacity * rng.range(0.5, 1.0)).toFixed(2)}"/>`;
  }
  const lit = litRegionPath(R, phase);
  const rimOpacity = info.illumination < 0.08 ? 0.3 : 0.16;
  return {
    defs: `
    <radialGradient id="ls-${uid}-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${palette.glow}" stop-opacity="0.52"/>
      <stop offset="28%" stop-color="${palette.glow}" stop-opacity="0.2"/>
      <stop offset="100%" stop-color="${palette.glow}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="ls-${uid}-moon" cx="36%" cy="30%" r="80%">
      <stop offset="0%" stop-color="${moonTop}"/>
      <stop offset="100%" stop-color="${moonEdge}"/>
    </radialGradient>
    <clipPath id="ls-${uid}-disc"><circle r="${f(R)}"/></clipPath>`,
    body: `
  <g transform="translate(${f(cx)} ${f(cy)})">
    <circle r="${f(R * 3.4)}" fill="url(#ls-${uid}-glow)"${animate ? ' class="ls-breathe"' : ''}/>
    <circle r="${f(R)}" fill="${palette.moonDark}"/>
    <g clip-path="url(#ls-${uid}-disc)">
      <path d="${lit}" fill="url(#ls-${uid}-moon)"/>
      ${craters}
    </g>
    <circle r="${f(R)}" fill="none" stroke="${palette.moon}" stroke-opacity="${rimOpacity}" stroke-width="1"/>
  </g>`,
  };
}

function buildText(rng, width, height, palette, options, meta, uid, text) {
  const m = Math.round(Math.min(width, height) * 0.062);
  const small = Math.round(Math.min(width, height) * 0.0155);
  const titleSize = Math.max(30, Math.round(Math.min(width, height) * 0.072));
  const titleFont = Math.round(titleSize * 0.92);
  const usable = width - m * 2;
  const maxChars = Math.max(10, Math.min(38, Math.floor(usable / (titleFont * 0.5))));
  const lines = wrapTitle(text, maxChars, 4);
  const centered = rng.chance(0.45);
  const anchor = centered ? 'middle' : 'start';
  const tx = centered ? width / 2 : m;

  const lineHeight = Math.round(titleFont * 1.06);
  const metaSize = Math.round(small * 0.92);
  const titleBottom = height - m - Math.round(metaSize * 2.4);
  let titleSvg = '';
  lines.forEach((line, idx) => {
    const y = titleBottom - (lines.length - 1 - idx) * lineHeight;
    titleSvg += `<text x="${f(tx)}" y="${f(y)}" text-anchor="${anchor}" font-family="${SERIF}" font-size="${titleFont}" fill="${palette.text}" letter-spacing="0.2">${esc(line)}</text>`;
  });

  const shortSeed = String(meta.seed).length > 18 ? String(meta.seed).slice(0, 16) + '…' : String(meta.seed);
  const subY = height - m;
  const sub = `${palette.label.toUpperCase()} · SEED ${shortSeed.toUpperCase()}`;

  const frame = `<rect x="${f(m * 0.55)}" y="${f(m * 0.55)}" width="${f(width - m * 1.1)}" height="${f(height - m * 1.1)}" fill="none" stroke="${palette.text}" stroke-opacity="0.16" stroke-width="1"/>`;

  const metaLine1 = `LUNARSCAPE`;
  const metaLine2 = `N° ${meta.posterNo}`;
  const right1 = meta.phaseName.toUpperCase();
  const right2 = `${meta.date} · ${meta.percent}% LIT`;
  const topY1 = m + small;
  const topY2 = m + small * 2.5;

  return `
  ${frame}
  <text x="${f(m)}" y="${f(topY1)}" font-family="${MONO}" font-size="${small}" font-weight="600" letter-spacing="${f(small * 0.22)}" fill="${palette.accent}">${metaLine1}</text>
  <text x="${f(m)}" y="${f(topY2)}" font-family="${MONO}" font-size="${metaSize}" letter-spacing="${f(metaSize * 0.16)}" fill="${palette.meta}" opacity="0.85">${esc(metaLine2)}</text>
  <text x="${f(width - m)}" y="${f(topY1)}" text-anchor="end" font-family="${MONO}" font-size="${small}" font-weight="600" letter-spacing="${f(small * 0.14)}" fill="${palette.meta}">${esc(right1)}</text>
  <text x="${f(width - m)}" y="${f(topY2)}" text-anchor="end" font-family="${MONO}" font-size="${metaSize}" letter-spacing="${f(metaSize * 0.12)}" fill="${palette.meta}" opacity="0.85">${esc(right2)}</text>
  ${titleSvg}
  <text x="${f(tx)}" y="${f(subY)}" text-anchor="${anchor}" font-family="${MONO}" font-size="${metaSize}" letter-spacing="${f(metaSize * 0.16)}" fill="${palette.meta}" opacity="0.8">${esc(sub)}</text>`;
}

/**
 * Compose one poster.
 * @param {object} options {text, seed, palette, aspect, phase, date, animate, grain}
 * @returns {{svg: string, meta: object}}
 */
function compose(options = {}) {
  const text = String(options.text ?? 'quiet night').replace(/\s+/g, ' ').trim() || 'quiet night';
  const seed = options.seed === undefined || options.seed === null || options.seed === ''
    ? text
    : String(options.seed);
  const palette = getPalette(options.palette || 'midnight');
  const aspectName = options.aspect || 'poster';
  const aspect = ASPECTS[aspectName];
  if (!aspect) {
    throw new Error(`unknown aspect "${options.aspect}" — try one of: ${Object.keys(ASPECTS).join(', ')}`);
  }
  const { width: W, height: H } = aspect;
  const animate = options.animate === true;
  const grain = options.grain !== false;

  let phase;
  let dateLabel;
  const hasPhase = typeof options.phase === 'number' && Number.isFinite(options.phase);
  const date = options.date instanceof Date ? options.date : null;
  const validDate = date && !Number.isNaN(date.getTime());
  if (hasPhase) {
    phase = wrapPhase(options.phase);
    dateLabel = validDate ? fmtDate(date) : `PHASE ${phase.toFixed(2)}`;
  } else if (validDate) {
    phase = phaseForDate(date);
    dateLabel = fmtDate(date);
  } else {
    const now = new Date();
    phase = phaseForDate(now);
    dateLabel = fmtDate(now);
  }
  const info = moonInfo(phase);

  const posterNo = pad(hashString(`${text}|${seed}`) % 1000, 3);
  const uid = hashString([text, seed, palette.id, aspectName, phase.toFixed(4), animate, grain, dateLabel].join('|'))
    .toString(36)
    .slice(0, 6);

  const rootRng = createRng(seed);
  const layoutRng = rootRng.fork('layout');
  const starRng = rootRng.fork('stars');
  const moonRng = rootRng.fork('moon');
  const terrainRng = rootRng.fork('terrain');
  const textRng = rootRng.fork('text');

  const horizon = Math.round(H * layoutRng.range(0.68, 0.8));
  const horizonVar = layoutRng.int(0, 2);
  const minDim = Math.min(W, H);
  const R = minDim * moonRng.range(0.1, 0.15);
  const lowMoon = layoutRng.chance(0.38);
  const cy = lowMoon
    ? horizon - R * layoutRng.range(0.55, 0.95)
    : moonRng.range(R * 1.5, Math.max(R * 1.8, horizon - R * 0.85));
  let cx;
  if (horizonVar === 0) cx = W * layoutRng.range(0.24, 0.36);
  else if (horizonVar === 1) cx = W * layoutRng.range(0.64, 0.76);
  else cx = W * layoutRng.range(0.46, 0.54);

  const meta = {
    text,
    seed,
    palette: palette.id,
    paletteLabel: palette.label,
    aspect: aspectName,
    width: W,
    height: H,
    phase: Number(phase.toFixed(4)),
    illumination: Number(info.illumination.toFixed(4)),
    percent: info.percent,
    waxing: info.waxing,
    phaseName: info.name,
    date: dateLabel,
    animate,
    grain,
    posterNo,
  };

  const moon = buildMoon(moonRng, cx, cy, R, palette, phase, info, animate, uid);
  const terrain = buildTerrain(terrainRng, W, H, horizon, palette);
  const stars = buildStars(starRng, W, horizon, palette, animate);
  const typography = buildText(textRng, W, H, palette, options, meta, uid, text);

  const grainNumber = hashString(`${seed}|grain`) % 100;
  const grainDefs = grain
    ? `
    <filter id="ls-${uid}-grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" seed="${grainNumber}"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>`
    : '';
  const grainRect = grain
    ? `<rect x="0" y="0" width="${W}" height="${H}" filter="url(#ls-${uid}-grain)" opacity="${palette.grainOpacity}"/>`
    : '';

  const styleBlock = animate
    ? `
  <style>
    .ls-tw{animation:ls-tw 4.6s ease-in-out infinite}
    @keyframes ls-tw{0%,100%{opacity:var(--ls-o,.8)}50%{opacity:calc(var(--ls-o,.8) * .3)}}
    .ls-breathe{animation:ls-breathe 9s ease-in-out infinite}
    @keyframes ls-breathe{0%,100%{opacity:.92}50%{opacity:.6}}
  </style>`
    : '';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(text)} — lunarscape ${palette.label} ${meta.phaseName}">
  <defs>
    <linearGradient id="ls-${uid}-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${palette.sky[0]}"/>
      <stop offset="55%" stop-color="${palette.sky[1]}"/>
      <stop offset="100%" stop-color="${palette.sky[2]}"/>
    </linearGradient>
    <linearGradient id="ls-${uid}-haze" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${palette.haze}" stop-opacity="0"/>
      <stop offset="55%" stop-color="${palette.haze}" stop-opacity="0.2"/>
      <stop offset="100%" stop-color="${palette.haze}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="ls-${uid}-scrim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${palette.scrim}" stop-opacity="0"/>
      <stop offset="100%" stop-color="${palette.scrim}" stop-opacity="${palette.scrimOpacity}"/>
    </linearGradient>
    <radialGradient id="ls-${uid}-vig" cx="50%" cy="46%" r="72%">
      <stop offset="0%" stop-color="#000000" stop-opacity="0"/>
      <stop offset="62%" stop-color="#000000" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.42"/>
    </radialGradient>${moon.defs}${grainDefs}
  </defs>${styleBlock}
  <rect x="0" y="0" width="${W}" height="${H}" fill="url(#ls-${uid}-sky)"/>
  ${stars}
  <rect x="0" y="${f(horizon - 110)}" width="${W}" height="220" fill="url(#ls-${uid}-haze)"/>
  ${moon.body}
  ${terrain}
  <rect x="0" y="${f(H * 0.6)}" width="${W}" height="${f(H * 0.4)}" fill="url(#ls-${uid}-scrim)"/>
  ${typography}
  <rect x="0" y="0" width="${W}" height="${H}" fill="url(#ls-${uid}-vig)"/>
  ${grainRect}
</svg>
`;
  return { svg, meta };
}

module.exports = { compose, ASPECTS, SERIF, MONO, wrapTitle, esc };
