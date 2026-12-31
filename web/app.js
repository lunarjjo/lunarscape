/* lunarscape playground — type a phrase, get a deterministic lunar poster. */
'use strict';

const $ = (id) => document.getElementById(id);

const state = {
  palette: 'midnight',
  aspect: 'poster',
  palettes: [],
  aspects: [],
  lastQuery: '',
  lastMeta: null,
};

let renderTimer = null;
let toastTimer = null;

function toast(text, isError) {
  const el = $('toast');
  el.textContent = text;
  el.classList.toggle('error', !!isError);
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

function todayString() {
  const now = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

function currentParams() {
  const params = new URLSearchParams();
  params.set('text', $('text').value.trim() || 'quiet night');
  const seed = $('seed').value.trim();
  if (seed) params.set('seed', seed);
  params.set('palette', state.palette);
  params.set('aspect', state.aspect);
  if ($('useToday').checked) params.set('date', todayString());
  else params.set('phase', Number($('phase').value).toFixed(2));
  params.set('animate', $('animate').checked ? '1' : '0');
  params.set('grain', $('grain').checked ? '1' : '0');
  return params;
}

async function render() {
  const params = currentParams();
  const query = params.toString();
  state.lastQuery = query;
  try {
    const res = await fetch(`/api/poster?${query}`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'request failed' }));
      toast(err.error || 'request failed', true);
      return;
    }
    const svg = await res.text();
    $('frame').innerHTML = svg;
    const metaHeader = res.headers.get('X-Lunarscape-Meta');
    if (metaHeader) {
      const meta = JSON.parse(decodeURIComponent(metaHeader));
      state.lastMeta = meta;
      $('meta').textContent = `${meta.width}×${meta.height} · ${meta.phaseName} · ${meta.percent}% lit · seed ${meta.seed} · ${meta.palette}`;
    }
  } catch (err) {
    toast('cannot reach the local server', true);
  }
}

function scheduleRender() {
  clearTimeout(renderTimer);
  renderTimer = setTimeout(render, 140);
}

function renderPalettes() {
  const wrap = $('palettes');
  wrap.innerHTML = '';
  for (const p of state.palettes) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch' + (p.id === state.palette ? ' on' : '');
    btn.title = p.label;
    btn.style.background = `linear-gradient(160deg, ${p.sky[0]} 0%, ${p.sky[1]} 55%, ${p.sky[2]} 78%, ${p.accent} 100%)`;
    const tag = document.createElement('span');
    tag.textContent = p.label.slice(0, 3).toLowerCase();
    btn.appendChild(tag);
    btn.onclick = () => {
      state.palette = p.id;
      renderPalettes();
      scheduleRender();
    };
    wrap.appendChild(btn);
  }
}

function renderAspects() {
  const wrap = $('aspects');
  wrap.innerHTML = '';
  for (const a of state.aspects) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn' + (a.id === state.aspect ? ' on' : '');
    btn.textContent = a.id;
    btn.title = `${a.width}×${a.height} — ${a.label}`;
    btn.onclick = () => {
      state.aspect = a.id;
      renderAspects();
      scheduleRender();
    };
    wrap.appendChild(btn);
  }
}

function updatePhaseLabel() {
  $('phaseLabel').textContent = $('useToday').checked
    ? 'auto (tonight)'
    : `manual ${Number($('phase').value).toFixed(2)}`;
}

async function download() {
  if (!state.lastQuery) return;
  try {
    const res = await fetch(`/api/poster?${state.lastQuery}`);
    const blob = await res.blob();
    const meta = state.lastMeta || { seed: 'lunarscape', palette: state.palette, aspect: state.aspect };
    const slug = String(meta.seed).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'poster';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `lunarscape-${slug}-${meta.palette || state.palette}-${meta.aspect || state.aspect}.svg`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('svg downloaded');
  } catch (err) {
    toast('download failed', true);
  }
}

async function boot() {
  const [palRes, aspRes] = await Promise.all([fetch('/api/palettes'), fetch('/api/aspects')]);
  state.palettes = (await palRes.json()).palettes || [];
  state.aspects = (await aspRes.json()).aspects || [];
  renderPalettes();
  renderAspects();
  updatePhaseLabel();
  await render();

  $('text').addEventListener('input', scheduleRender);
  $('seed').addEventListener('input', scheduleRender);
  $('shuffle').onclick = () => {
    $('seed').value = Math.random().toString(36).slice(2, 10);
    scheduleRender();
  };
  $('phase').addEventListener('input', () => {
    $('useToday').checked = false;
    updatePhaseLabel();
    scheduleRender();
  });
  $('useToday').addEventListener('change', () => {
    updatePhaseLabel();
    scheduleRender();
  });
  $('animate').addEventListener('change', scheduleRender);
  $('grain').addEventListener('change', scheduleRender);
  $('download').onclick = download;
  $('copySeed').onclick = async () => {
    const seed = ($('seed').value.trim() || $('text').value.trim() || 'quiet night');
    try {
      await navigator.clipboard.writeText(seed);
      toast('seed copied: ' + seed);
    } catch (err) {
      toast('clipboard unavailable', true);
    }
  };
}

boot().catch(() => toast('failed to load playground assets', true));
