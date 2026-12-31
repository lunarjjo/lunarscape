#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { compose, ASPECTS } = require('../src/compose');
const { listPalettes } = require('../src/palette');
const { createServer } = require('../src/server');
const pkg = require('../package.json');

const PALETTE_LIST = listPalettes().map((p) => p.id);
const ASPECT_LIST = Object.keys(ASPECTS);

function help() {
  return `lunarscape ${pkg.version} — generative lunar landscape posters

Usage:
  lunarscape "<phrase>" [options]
  lunarscape serve [--port 4173] [--host 127.0.0.1]

Options:
  --seed <text>        deterministic seed (default: the phrase itself)
  --palette <name>     ${PALETTE_LIST.join(' | ')} (default: midnight)
  --aspect <name>      ${ASPECT_LIST.join(' | ')} (default: poster)
  --phase <0..1>       moon phase override: 0 new, 0.25 first quarter, 0.5 full, 0.75 last quarter
  --date <YYYY-MM-DD>  compute the real moon phase for that date (default: today)
  --out <file>         write SVG to a file (default: stdout)
  --animate            add star twinkle and moon glow animation
  --no-grain           disable film grain
  --list-palettes      print palette ids and labels
  --list-aspects       print aspect names and dimensions
  -v, --version        print version
  -h, --help           show this help

Examples:
  lunarscape "quiet night over the city" --seed 42 --palette aurora --out night.svg
  lunarscape "selamat malam" --aspect story --phase 0.75 --animate --out story.svg
  lunarscape serve --port 4173
`;
}

function fail(message) {
  process.stderr.write(`lunarscape: ${message}\n`);
  process.stderr.write('run "lunarscape --help" for usage\n');
  process.exitCode = 1;
}

function parseDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error(`invalid --date "${value}" (expected YYYY-MM-DD)`);
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) throw new Error(`invalid --date "${value}"`);
  return date;
}

function parsePhase(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) throw new Error(`invalid --phase "${value}" (expected a number 0..1)`);
  return ((n % 1) + 1) % 1;
}

function parseArgs(argv) {
  const opts = {};
  const positionals = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith('-')) {
      positionals.push(arg);
      continue;
    }
    const [flag, inline] = arg.includes('=') ? [arg.slice(0, arg.indexOf('=')), arg.slice(arg.indexOf('=') + 1)] : [arg, null];
    const takeValue = () => {
      if (inline !== null) return inline;
      i += 1;
      if (i >= argv.length) throw new Error(`missing value for ${flag}`);
      return argv[i];
    };
    switch (flag) {
      case '--seed': opts.seed = takeValue(); break;
      case '--palette': opts.palette = takeValue(); break;
      case '--aspect': opts.aspect = takeValue(); break;
      case '--phase': opts.phase = parsePhase(takeValue()); break;
      case '--date': opts.date = parseDate(takeValue()); break;
      case '--out': opts.out = takeValue(); break;
      case '--animate': opts.animate = true; break;
      case '--no-animate': opts.animate = false; break;
      case '--no-grain': opts.grain = false; break;
      case '--grain': opts.grain = true; break;
      case '--help': case '-h': opts.help = true; break;
      case '--version': case '-v': opts.version = true; break;
      case '--list-palettes': opts.listPalettes = true; break;
      case '--list-aspects': opts.listAspects = true; break;
      default:
        throw new Error(`unknown option ${flag}`);
    }
  }
  return { opts, positionals };
}

function serve(args) {
  const { opts, positionals } = parseArgs(args);
  if (positionals.length) throw new Error(`unexpected argument "${positionals[0]}" for serve`);
  const port = opts.portOverride !== undefined ? Number(opts.portOverride) : 4173;
  const host = opts.hostOverride || '127.0.0.1';
  const server = createServer();
  server.listen(port, host, () => {
    const addr = server.address();
    process.stdout.write(`lunarscape playground → http://${host === '0.0.0.0' ? '127.0.0.1' : host}:${addr.port}\n`);
  });
  const stop = () => server.close(() => process.exit(0));
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
  return server;
}

function main(argv) {
  if (argv[0] === 'serve') {
    // parse serve-specific flags before the shared parser rejects them
    let port = 4173;
    let host = '127.0.0.1';
    for (let i = 1; i < argv.length; i++) {
      if (argv[i] === '--port' && argv[i + 1]) port = Number(argv[++i]);
      else if (argv[i].startsWith('--port=')) port = Number(argv[i].slice(7));
      else if (argv[i] === '--host' && argv[i + 1]) host = argv[++i];
      else if (argv[i].startsWith('--host=')) host = argv[i].slice(7);
    }
    const server = createServer();
    server.on('error', (err) => fail(err.message));
    server.listen(port, host, () => {
      const addr = server.address();
      process.stdout.write(`lunarscape playground → http://${host === '0.0.0.0' ? '127.0.0.1' : host}:${addr.port}\n`);
    });
    const stop = () => server.close(() => process.exit(0));
    process.on('SIGINT', stop);
    process.on('SIGTERM', stop);
    return;
  }

  let parsed;
  try {
    parsed = parseArgs(argv);
  } catch (err) {
    fail(err.message);
    return;
  }
  const { opts, positionals } = parsed;

  if (opts.help) { process.stdout.write(help()); return; }
  if (opts.version) { process.stdout.write(`${pkg.version}\n`); return; }
  if (opts.listPalettes) {
    for (const p of listPalettes()) process.stdout.write(`${p.id.padEnd(10)} ${p.label}\n`);
    return;
  }
  if (opts.listAspects) {
    for (const [id, a] of Object.entries(ASPECTS)) {
      process.stdout.write(`${id.padEnd(10)} ${a.width}x${a.height}  ${a.label}\n`);
    }
    return;
  }

  const text = positionals.join(' ').trim() || 'quiet night';
  const composeOpts = { text, palette: opts.palette || 'midnight', aspect: opts.aspect || 'poster' };
  if (opts.seed !== undefined) composeOpts.seed = opts.seed;
  if (opts.phase !== undefined) composeOpts.phase = opts.phase;
  if (opts.date !== undefined) composeOpts.date = opts.date;
  if (opts.animate !== undefined) composeOpts.animate = opts.animate;
  if (opts.grain !== undefined) composeOpts.grain = opts.grain;

  let result;
  try {
    result = compose(composeOpts);
  } catch (err) {
    fail(err.message);
    return;
  }

  if (opts.out) {
    const outPath = path.resolve(opts.out);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, result.svg, 'utf8');
    const { meta } = result;
    process.stdout.write(
      `wrote ${opts.out} — ${meta.width}x${meta.height} · ${meta.phaseName} · ${meta.percent}% lit · palette ${meta.palette}\n`,
    );
  } else {
    process.stdout.write(result.svg);
  }
}

if (require.main === module) main(process.argv.slice(2));

module.exports = { main, parseArgs };
