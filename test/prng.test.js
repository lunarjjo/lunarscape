'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createRng, hashString } = require('../src/prng');

test('hashString is deterministic and 32-bit', () => {
  assert.equal(hashString('lunar'), hashString('lunar'));
  assert.notEqual(hashString('lunar'), hashString('lunar '));
  assert.ok(hashString('x') >= 0 && hashString('x') <= 0xffffffff);
  assert.ok(hashString('') >= 0);
});

test('same seed -> same stream, different seed -> different stream', () => {
  const a = createRng('moon');
  const b = createRng('moon');
  const c = createRng('moonlight');
  const seqA = Array.from({ length: 8 }, () => a());
  const seqB = Array.from({ length: 8 }, () => b());
  const seqC = Array.from({ length: 8 }, () => c());
  assert.deepEqual(seqA, seqB);
  assert.notDeepEqual(seqA, seqC);
});

test('values stay in [0, 1)', () => {
  const rng = createRng(12345);
  for (let i = 0; i < 500; i++) {
    const v = rng();
    assert.ok(v >= 0 && v < 1, `out of range: ${v}`);
  }
});

test('range and int bounds hold', () => {
  const rng = createRng('bounds');
  const seen = new Set();
  for (let i = 0; i < 300; i++) {
    const r = rng.range(-5, 5);
    assert.ok(r >= -5 && r <= 5);
    const n = rng.int(1, 3);
    assert.ok(Number.isInteger(n) && n >= 1 && n <= 3);
    seen.add(n);
  }
  assert.deepEqual([...seen].sort(), [1, 2, 3]);
});

test('pick and chance behave', () => {
  const rng = createRng('pick');
  const items = ['a', 'b', 'c'];
  for (let i = 0; i < 60; i++) assert.ok(items.includes(rng.pick(items)));
  assert.equal(createRng('x').chance(0), false);
  assert.equal(createRng('x').chance(1), true);
});

test('fork streams are independent of call order', () => {
  const r1 = createRng('seed').fork('stars');
  const r2 = createRng('seed').fork('stars');
  const other = createRng('seed');
  other();
  other();
  other();
  assert.equal(r1(), r2());
  assert.notEqual(createRng('seed').fork('stars')(), createRng('seed').fork('moon')());
});
