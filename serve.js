/**
 * Production server for userhub-shell.
 *
 * Serves only the pre-built dist/ folder — no source code, no Vite.
 *
 * Proxy map:
 *   /api/*     → API_URL      (Express backend,    port 3001)
 *   /remote/*  → REMOTE_URL   (Analytics MFE,      port 5001)
 *   /modules/* → MODULES_URL  (Modules MFE,         port 5004)
 *                              covers remoteEntry.js AND all chunk fetches
 *   everything else → dist/index.html (SPA fallback)
 */

import express from 'express';
import http    from 'http';
import https   from 'https';
import path    from 'path';
import { fileURLToPath } from 'url';

const __dirname    = path.dirname(fileURLToPath(import.meta.url));

const app          = express();
const PORT         = process.env.PORT        || 4173;
const API_URL      = process.env.API_URL     || 'http://localhost:3001';
const REMOTE_URL   = process.env.REMOTE_URL  || 'http://localhost:5001';
const MODULES_URL  = process.env.MODULES_URL || 'http://localhost:5004';

function forward(req, res, targetBase) {
  const target = new URL(targetBase);
  const client = target.protocol === 'https:' ? https : http;
  const options = {
    hostname: target.hostname,
    port:     target.port || (target.protocol === 'https:' ? 443 : 80),
    path:     req.url,
    method:   req.method,
    headers:  { ...req.headers, host: target.host },
  };
  const proxyReq = client.request(options, proxyRes => {
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(res, { end: true });
  });
  proxyReq.on('error', err => {
    console.error(`[Proxy error] ${req.method} ${req.url} → ${targetBase} : ${err.message}`);
    if (!res.headersSent) res.status(502).send('Bad Gateway — upstream not reachable');
  });
  req.pipe(proxyReq, { end: true });
}

// ── Proxy middleware ─────────────────────────────────────────────────────────
app.use((req, res, next) => {
  if (req.url.startsWith('/api'))     return forward(req, res, API_URL);
  if (req.url.startsWith('/remote'))  { req.url = req.url.slice('/remote'.length) || '/'; return forward(req, res, REMOTE_URL); }
  if (req.url.startsWith('/modules')) return forward(req, res, MODULES_URL);
  next();
});

// ── Static + SPA fallback ────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'dist')));
app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'dist', 'index.html')));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ Shell serving dist/ on http://localhost:${PORT}`);
  console.log(`   API     → ${API_URL}`);
  console.log(`   Remote  → ${REMOTE_URL}`);
  console.log(`   Modules → ${MODULES_URL}`);
});
