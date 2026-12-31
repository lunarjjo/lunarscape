'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createServer } = require('../src/server');

async function start() {
  const server = createServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const { port } = server.address();
  return { server, base: `http://127.0.0.1:${port}` };
}

test('playground pages and catalog endpoints', async (t) => {
  const { server, base } = await start();
  t.after(() => server.close());

  const home = await fetch(`${base}/`);
  assert.equal(home.status, 200);
  assert.match(home.headers.get('content-type'), /text\/html/);
  const html = await home.text();
  assert.ok(html.includes('lunarscape') && html.includes('/app.js'));
  assert.equal((await fetch(`${base}/style.css`)).status, 200);
  assert.equal((await fetch(`${base}/app.js`)).status, 200);

  const pal = await (await fetch(`${base}/api/palettes`)).json();
  assert.ok(pal.palettes.length >= 6);
  assert.ok(pal.palettes.some((p) => p.id === 'midnight'));

  const asp = await (await fetch(`${base}/api/aspects`)).json();
  assert.ok(asp.aspects.some((a) => a.id === 'poster' && a.width === 800 && a.height === 1200));
  assert.ok(asp.aspects.some((a) => a.id === 'wallpaper' && a.width === 1280 && a.height === 720));
});

test('poster endpoint is deterministic and returns svg + meta header', async (t) => {
  const { server, base } = await start();
  t.after(() => server.close());
  const url = `${base}/api/poster?text=hello%20moon&seed=7&palette=aurora&aspect=square&phase=0.5&animate=0&grain=0`;
  const r1 = await fetch(url);
  assert.equal(r1.status, 200);
  assert.match(r1.headers.get('content-type'), /image\/svg\+xml/);
  const meta = JSON.parse(decodeURIComponent(r1.headers.get('x-lunarscape-meta')));
  assert.equal(meta.palette, 'aurora');
  assert.equal(meta.aspect, 'square');
  assert.equal(meta.width, 1000);
  assert.equal(meta.phaseName, 'full moon');
  const s1 = await r1.text();
  const s2 = await (await fetch(url)).text();
  assert.equal(s1, s2);
  assert.ok(s1.startsWith('<svg '));
});

test('poster endpoint handles date and defaults', async (t) => {
  const { server, base } = await start();
  t.after(() => server.close());
  const res = await fetch(`${base}/api/poster?text=today&date=2000-01-07`);
  assert.equal(res.status, 200);
  const meta = JSON.parse(decodeURIComponent(res.headers.get('x-lunarscape-meta')));
  assert.ok(meta.phase < 0.02, `phase ${meta.phase}`);
  assert.equal(meta.date, '2000-01-07');
  assert.equal(meta.palette, 'midnight');
  const svg = await res.text();
  assert.ok(svg.includes('width="800"'));
  assert.ok(svg.includes('@keyframes'), 'animate defaults to on in the playground');
});

test('bad queries are 400 and unknown routes 404', async (t) => {
  const { server, base } = await start();
  t.after(() => server.close());

  const badPalette = await fetch(`${base}/api/poster?palette=neon`);
  assert.equal(badPalette.status, 400);
  assert.match((await badPalette.json()).error, /unknown palette/);

  const badAspect = await fetch(`${base}/api/poster?aspect=banner`);
  assert.equal(badAspect.status, 400);

  const badDate = await fetch(`${base}/api/poster?date=not-a-date`);
  assert.equal(badDate.status, 400);

  assert.equal((await fetch(`${base}/nope`)).status, 404);
  assert.equal((await fetch(`${base}/package.json`)).status, 404);

  const post = await fetch(`${base}/api/poster`, { method: 'POST' });
  assert.equal(post.status, 405);
});
