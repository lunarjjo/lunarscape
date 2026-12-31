'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { compose, ASPECTS, wrapTitle } = require('../src/compose');

const FIXED = {
  text: 'quiet night over the city',
  seed: '42',
  palette: 'midnight',
  aspect: 'poster',
  phase: 0.5,
  animate: false,
  grain: true,
};

test('same options -> byte-identical svg', () => {
  assert.equal(compose(FIXED).svg, compose({ ...FIXED }).svg);
});

test('different seeds or palettes change the output', () => {
  assert.notEqual(compose(FIXED).svg, compose({ ...FIXED, seed: '43' }).svg);
  assert.notEqual(compose(FIXED).svg, compose({ ...FIXED, palette: 'aurora' }).svg);
  assert.equal(compose({ ...FIXED, palette: 'AURORA' }).meta.palette, 'aurora');
});

test('aspect sizes land in the svg and meta', () => {
  for (const [name, a] of Object.entries(ASPECTS)) {
    const { svg, meta } = compose({ ...FIXED, aspect: name });
    assert.equal(meta.width, a.width);
    assert.equal(meta.height, a.height);
    assert.ok(svg.includes(`viewBox="0 0 ${a.width} ${a.height}"`), name);
    assert.ok(svg.includes(`width="${a.width}" height="${a.height}"`), name);
  }
});

test('phase and date metadata', () => {
  const full = compose({ ...FIXED, phase: 0.5 }).meta;
  assert.equal(full.percent, 100);
  assert.equal(full.phaseName, 'full moon');
  assert.equal(full.date, 'PHASE 0.50');

  const dated = compose({
    text: 'x', seed: '1', palette: 'midnight', aspect: 'poster',
    date: new Date(Date.UTC(2000, 0, 6, 18, 14)),
  }).meta;
  assert.ok(dated.phase < 0.01, `phase ${dated.phase}`);
  assert.equal(dated.phaseName, 'new moon');
  assert.equal(dated.date, '2000-01-06');

  // explicit phase wins over date; the date is still used as the label
  const both = compose({ ...FIXED, phase: 0.25, date: new Date(Date.UTC(2026, 11, 31)) }).meta;
  assert.equal(both.phaseName, 'first quarter');
  assert.equal(both.date, '2026-12-31');
});

test('poster number is stable and three digits', () => {
  const a = compose(FIXED).meta;
  const b = compose(FIXED).meta;
  assert.equal(a.posterNo, b.posterNo);
  assert.match(a.posterNo, /^\d{3}$/);
});

test('phrase text is XML-escaped and wrapped', () => {
  const evil = '<script>alert("x")</script> & \'quotes\'';
  const { svg, meta } = compose({ ...FIXED, text: evil });
  assert.equal(meta.text, evil);
  assert.ok(!svg.includes('<script>alert'));
  assert.ok(svg.includes('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &apos;quotes&apos;'));
  assert.ok(!/&(?![a-zA-Z#][a-zA-Z0-9]*;)/.test(svg), 'raw ampersand leaked into svg');
  assert.ok(wrapTitle(evil, 20).length >= 2);

  assert.deepEqual(wrapTitle('one two three four', 9), ['one two', 'three', 'four']);
  assert.deepEqual(wrapTitle('supercalifragilistic', 8), ['supercal', 'ifragili', 'stic']);
  const many = wrapTitle(Array.from({ length: 12 }, (_, i) => `word${i}`).join(' '), 10, 3);
  assert.equal(many.length, 3);
  assert.ok(many[2].endsWith('…'));
});

test('svg structure basics', () => {
  const { svg } = compose(FIXED);
  assert.ok(svg.startsWith('<svg '));
  assert.ok(svg.trimEnd().endsWith('</svg>'));
  assert.ok(svg.includes('role="img"'));
  assert.ok(svg.includes('aria-label='));
  assert.ok(!/<(?![a-zA-Z/!?])/.test(svg), 'broken tag start');
  assert.equal((svg.match(/<defs>/g) || []).length, 1);
  assert.equal((svg.match(/<\/defs>/g) || []).length, 1);
  assert.equal((svg.match(/<g /g) || []).length, (svg.match(/<\/g>/g) || []).length);
});

test('grain and animation toggles', () => {
  const plain = compose({ ...FIXED, animate: false, grain: false }).svg;
  assert.ok(!plain.includes('feTurbulence'));
  assert.ok(!plain.includes('@keyframes'));
  const fancy = compose({ ...FIXED, animate: true, grain: true }).svg;
  assert.ok(fancy.includes('feTurbulence'));
  assert.ok(fancy.includes('@keyframes ls-tw'));
  assert.ok(fancy.includes('ls-tw'));
});

test('unknown palette or aspect throws a clear error', () => {
  assert.throws(() => compose({ ...FIXED, palette: 'nope' }), /unknown palette/);
  assert.throws(() => compose({ ...FIXED, aspect: 'banner' }), /unknown aspect/);
});

test('svg ids are unique per configuration', () => {
  const a = compose(FIXED).svg;
  const b = compose({ ...FIXED, seed: '99' }).svg;
  const idA = a.match(/id="ls-([a-z0-9]+)-sky"/)[1];
  const idB = b.match(/id="ls-([a-z0-9]+)-sky"/)[1];
  assert.notEqual(idA, idB);
});

test('empty or missing phrase falls back safely', () => {
  const { svg, meta } = compose({ text: '   ', seed: undefined, palette: 'mono', phase: 0.5 });
  assert.ok(meta.text.length > 0);
  assert.ok(svg.startsWith('<svg '));
});
