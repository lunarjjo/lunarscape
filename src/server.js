'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { compose, ASPECTS } = require('./compose');
const { listPalettes } = require('./palette');

const WEB_DIR = path.join(__dirname, '..', 'web');
const STATIC_FILES = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/style.css', 'style.css'],
  ['/app.js', 'app.js'],
]);
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
};

function boolParam(value, fallback) {
  if (value === null || value === '') return fallback;
  return !['0', 'false', 'off', 'no'].includes(String(value).toLowerCase());
}

function createServer() {
  return http.createServer((req, res) => {
    try {
      const url = new URL(req.url, 'http://127.0.0.1');
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'method not allowed' }));
        return;
      }
      if (url.pathname === '/api/palettes') {
        const body = JSON.stringify({ palettes: listPalettes() });
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end(req.method === 'HEAD' ? undefined : body);
        return;
      }
      if (url.pathname === '/api/aspects') {
        const aspects = Object.entries(ASPECTS).map(([id, a]) => ({ id, ...a }));
        const body = JSON.stringify({ aspects });
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end(req.method === 'HEAD' ? undefined : body);
        return;
      }
      if (url.pathname === '/api/poster') {
        const q = url.searchParams;
        const opts = {
          text: q.get('text') || 'quiet night',
          seed: q.get('seed') || undefined,
          palette: q.get('palette') || 'midnight',
          aspect: q.get('aspect') || 'poster',
          animate: boolParam(q.get('animate'), true),
          grain: boolParam(q.get('grain'), true),
        };
        const phaseParam = q.get('phase');
        if (phaseParam !== null && phaseParam !== '' && Number.isFinite(Number(phaseParam))) {
          opts.phase = Number(phaseParam);
        }
        const dateParam = q.get('date');
        if (dateParam) {
          const normalized = /^\d{4}-\d{2}-\d{2}$/.test(dateParam) ? `${dateParam}T00:00:00Z` : dateParam;
          const parsed = new Date(normalized);
          if (Number.isNaN(parsed.getTime())) {
            res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify({ error: `invalid date "${dateParam}"` }));
            return;
          }
          opts.date = parsed;
        }
        try {
          const out = compose(opts);
          res.writeHead(200, {
            'Content-Type': 'image/svg+xml; charset=utf-8',
            'Cache-Control': 'no-store',
            'X-Lunarscape-Meta': encodeURIComponent(JSON.stringify(out.meta)),
          });
          res.end(req.method === 'HEAD' ? undefined : out.svg);
        } catch (err) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: err.message }));
        }
        return;
      }
      const file = STATIC_FILES.get(url.pathname);
      if (file) {
        const full = path.join(WEB_DIR, file);
        const body = fs.readFileSync(full);
        res.writeHead(200, {
          'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
          'Cache-Control': 'no-store',
        });
        res.end(req.method === 'HEAD' ? undefined : body);
        return;
      }
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('not found');
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('server error');
    }
  });
}

module.exports = { createServer };
