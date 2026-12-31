'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const CLI = path.join(__dirname, '..', 'bin', 'lunarscape.js');

function run(...args) {
  return spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8' });
}

test('writes an svg file and reports metadata', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lunarscape-'));
  const out = path.join(dir, 'nested', 'poster.svg');
  const res = run('quiet moon', '--seed', 'abc', '--palette', 'ice', '--aspect', 'story', '--phase', '0.25', '--out', out);
  assert.equal(res.status, 0, res.stderr);
  assert.match(res.stdout, /wrote /);
  assert.match(res.stdout, /720x1280/);
  assert.match(res.stdout, /first quarter/);
  const svg = fs.readFileSync(out, 'utf8');
  assert.ok(svg.startsWith('<svg '));
  assert.ok(svg.includes('viewBox="0 0 720 1280"'));
  fs.rmSync(dir, { recursive: true, force: true });
});

test('prints svg to stdout by default', () => {
  const res = run('hello', '--palette', 'mono', '--phase', '0.5');
  assert.equal(res.status, 0, res.stderr);
  assert.ok(res.stdout.startsWith('<svg '));
  assert.ok(res.stdout.trimEnd().endsWith('</svg>'));
});

test('date flag computes the real phase', () => {
  // 2000-01-07 00:00 UTC is ~6h after the reference new moon (2000-01-06 18:14 UTC)
  const res = run('reference night', '--date', '2000-01-07', '--palette', 'midnight');
  assert.equal(res.status, 0, res.stderr);
  assert.match(res.stdout, /new moon/);
  assert.match(res.stdout, /2000-01-07/);
});

test('list, version and help flags', () => {
  const pal = run('--list-palettes');
  assert.equal(pal.status, 0);
  for (const id of ['midnight', 'aurora', 'antique', 'mono']) assert.ok(pal.stdout.includes(id));

  const asp = run('--list-aspects');
  assert.equal(asp.status, 0);
  assert.ok(asp.stdout.includes('wallpaper') && asp.stdout.includes('1280x720'));

  assert.match(run('--version').stdout, /^\d+\.\d+\.\d+\n$/);
  assert.match(run('--help').stdout, /Usage:/);
});

test('unknown palettes, aspects, flags and bad values fail cleanly', () => {
  for (const args of [
    ['x', '--palette', 'neon'],
    ['x', '--aspect', 'banner'],
    ['x', '--wat'],
    ['x', '--date', '31-12-2026'],
    ['x', '--phase', 'abc'],
    ['--seed'],
  ]) {
    const res = run(...args);
    assert.equal(res.status, 1, `expected failure for: ${args.join(' ')}`);
    assert.match(res.stderr, /lunarscape:/);
    assert.ok(!res.stdout.includes('<svg'));
  }
});
