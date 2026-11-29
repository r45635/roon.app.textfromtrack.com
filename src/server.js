'use strict';

const express = require('express');
const path = require('path');
const fs = require('fs');

const config = require('./config');
const logger = require('./utils/logger');
const apiRouter = require('./api/routes');
const roonClient = require('./roon/roonClient');
const { watchRoon } = require('./lyrics/nowPlayingLyrics');
const { watchQueue } = require('./lyrics/queuePrefetch');
const { buildError, E } = require('./utils/normalize');
const { hostGuard, originGuard } = require('./utils/requestGuards');
const { accessGuard } = require('./utils/accessGuard');
const { txtRecord, serviceHost, withdrawAdvert } = require('./utils/mdnsAdvert');
const pkg = require('../package.json');

const app = express();

// ─── Request guards (no auth, LAN-exposed API) ────────────────────────────────
app.use(hostGuard(config.allowedHosts));
app.use(originGuard);
app.use(accessGuard(config.accessToken));

// ─── Body parsing ─────────────────────────────────────────────────────────────
// The TFT webhook needs its raw body for HMAC verification: parse it first so
// express.json() leaves it alone. No urlencoded parser: browsers can send HTML
// forms cross-site without a preflight, and the UI only posts JSON.
app.use('/api/tft/webhook', express.raw({ type: 'application/json' }));
app.use(express.json());

// ─── Request logging ──────────────────────────────────────────────────────────
app.use((req, _res, next) => {
  logger.debug({ method: req.method, url: req.url }, 'HTTP request');
  next();
});

// ─── API routes ───────────────────────────────────────────────────────────────
app.use('/api', apiRouter);

// ─── Serve frontend (production build or after `npm run build`) ───────────────
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(clientDist, 'index.html'));
    }
  });
} else {
  app.get('/', (_req, res) => {
    res.send(
      '<h2>TextFromTrack Roon Companion — API running</h2>' +
      '<p>Run <code>npm run build</code> then restart, or use <code>npm run dev:client</code> on port 5173.</p>'
    );
  });
}

// ─── Global error handler ─────────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, _next) => {
  logger.error({ err: err.message, stack: err.stack }, 'Unhandled error');
  res.status(500).json(buildError(E.UNKNOWN_ERROR, err.message || 'An unexpected error occurred'));
});

// Express 4 does not catch errors thrown by async route handlers: they surface
// as unhandled rejections, which terminate Node by default — one bad request
// would take the whole backend down. Log them instead.
process.on('unhandledRejection', (err) => {
  logger.error({ err: err && err.message, stack: err && err.stack }, 'Unhandled promise rejection');
});

// ─── Start ────────────────────────────────────────────────────────────────────
app.listen(config.port, () => {
  logger.info({ port: config.port, env: config.nodeEnv }, 'TextFromTrack Roon Companion started');
  logger.info(`Open http://localhost:${config.port}`);

  // Ask the TextFromTrack platform for its lyrics servers (TFT-LYRICS-API) now, so the first
  // lookups already use it. Needs a TFT token; without one this is a no-op.
  require('./lyrics/tftLyricsServers').refreshIfDue();

  // Advertise on the LAN via mDNS so Electron instances on other machines can
  // discover this backend and offer to connect to it instead of starting their own.
  try {
    const { Bonjour } = require('bonjour-service');
    const os = require('os');
    const bonjour = new Bonjour();
    const service = bonjour.publish({
      name: `TextFromTrack @ ${os.hostname()}`,
      type: 'textfromtrack',
      port: config.port,
      // Own host name (see mdnsAdvert.js: announcing os.hostname() renames the Mac).
      host: serviceHost(os.hostname()),
      // What a screen learns before it asks: Roon state, version, and `api=get` — the promise
      // that /api/get answers from the player's chain (src/utils/mdnsAdvert.js).
      txt: txtRecord({ hostname: os.hostname(), roonEnabled: config.roonEnabled, version: pkg.version }),
    });
    // e.g. a second instance on the same host — not fatal, the backend still serves
    service.on('error', (err) => logger.warn({ err: err.message }, 'mDNS advertisement failed'));
    logger.info({ port: config.port }, 'mDNS service advertised (_textfromtrack._tcp)');
    // A signal listener replaces Node's default exit, so exit explicitly —
    // otherwise SIGTERM (Electron quit, docker stop) leaves the backend running.
    // Say goodbye on the LAN first, so screens drop this record now instead of at its TTL.
    let stopping = false;
    const stopBonjour = () => {
      if (stopping) return;
      stopping = true;
      withdrawAdvert(bonjour, () => process.exit(0));
    };
    process.once('SIGTERM', stopBonjour);
    process.once('SIGINT',  stopBonjour);
  } catch (err) {
    logger.warn({ err: err.message }, 'mDNS advertisement skipped');
  }
});

// Initialise Roon discovery (non-blocking), unless this runs as a lyrics server only.
if (config.roonEnabled) {
  try {
    roonClient.startRoon();
    watchRoon(roonClient);
    watchQueue(roonClient);
  } catch (err) {
    logger.error({ err: err.message }, 'Failed to start Roon discovery');
  }
} else {
  logger.info(
    'ROON_ENABLED=false — lyrics server only: no pairing, nothing to enable in Roon. ' +
    'Players that find this host over mDNS can still ask it for lyrics.'
  );
}

// Startup: register TFT webhook if WEBHOOK_BASE_URL is configured (non-blocking)
if (config.tftWebhookBaseUrl) {
  const webhookService = require('./textfromtrack/webhookService');
  webhookService.ensureWebhookRegistered().catch(err =>
    logger.warn({ err: err.message }, 'Webhook registration failed — polling will be used as fallback')
  );
}

module.exports = app;
