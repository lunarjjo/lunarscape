'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { PALETTES, listPalettes, getPalette, mix, hexToRgb } = require('../src/palette');

const HEX = /^#[0-9a-f]{6}$/i;

test('every palette is complete and valid', () => {
  for (const p of Object.values(PALETTES)) {
    assert.equal(p.sky.length, 3, p.id);
    assert.equal(p.terrain.length, 3, p.id);
    for (const key of ['glow', 'moon', 'moonDark', 'crater', 'stars', 'haze', 'text', 'accent', 'meta']) {
      assert.match(p[key], HEX, `${p.id}.${key}`);
    }
    for (const c of [...p.sky, ...p.terrain]) assert.match(c, HEX, `${p.id} color`);
    assert.ok(p.craterOpacity >= 0 && p.craterOpacity <= 0.5, p.id);
    assert.ok(p.grainOpacity >= 0 && p.grainOpacity <= 0.2, p.id);
    assert.ok(p.label.length > 0, p.id);
  }
});

test('palette ids are unique and listable', () => {
  const ids = Object.keys(PALETTES);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.length >= 6);
  const list = listPalettes();
  assert.equal(list.length, ids.length);
  assert.ok(list.some((p) => p.id === 'midnight'));
  assert.ok(list.every((p) => p.label && p.sky.length === 3 && typeof p.dark === 'boolean'));
});

test('getPalette is case-insensitive and throws on unknown', () => {
  assert.equal(getPalette('Midnight').id, 'midnight');
  assert.equal(getPalette(' antique ').label, 'Antique');
  assert.throws(() => getPalette('neon'), /unknown palette/);
  assert.throws(() => getPalette(''), /unknown palette/);
});

test('scrim defaults and antique overrides', () => {
  const mid = getPalette('midnight');
  assert.equal(mid.scrimOpacity, 0.6);
  assert.equal(mid.starOpacity, 1);
  const antique = getPalette('antique');
  assert.equal(antique.scrim, '#efe4cd');
  assert.ok(antique.scrimOpacity > 0.9);
  assert.ok(antique.starOpacity < 0.5);
});

test('mix blends hex colors', () => {
  assert.equal(mix('#000000', '#ffffff', 0), '#000000');
  assert.equal(mix('#000000', '#ffffff', 1), '#ffffff');
  assert.equal(mix('#000000', '#ffffff', 0.5), '#808080');
  assert.equal(mix('#ffffff', '#000000', 9), '#000000');
  assert.deepEqual(hexToRgb('#8b5cf6'), [139, 92, 246]);
  assert.throws(() => hexToRgb('red'));
});
