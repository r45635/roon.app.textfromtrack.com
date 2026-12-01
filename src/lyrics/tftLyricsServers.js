'use strict';

/**
 * Lyrics servers handed out by the TextFromTrack platform (GET /api/v1/lyrics-servers), today
 * TFT-LYRICS-API at lyrics.textfromtrack.com. Each entry says how to use it (`auth`):
 *   - "path": the URL carries an access key (accounts from before platform 1.10);
 *   - "bearer": the URL has no key; send the user's own TFT token as `Authorization: Bearer`
 *     (every other account; 250 lookups a day, 429 after that). Missing = "path".
 * So:
 *   - it is asked for at runtime with the user's TFT token, never shipped in this public code;
 *   - it lives in memory only (never in the settings file a user might share);
 *   - it is never logged or shown: callers name it with lrclibClient.serverLabel() (host only);
 *   - the token goes only to the server the platform handed out for it (authHeaderFor()).
 * No token, or the platform says no, = no managed server: the user's own list still works.
 */

const logger = require('../utils/logger');

const DEFAULT_TTL_MS = 24 * 60 * 60 * 1000;
const RETRY_AFTER_FAILURE_MS = 10 * 60 * 1000;
// A wrong-key answer forces a refresh at most this often. While a rotation is half done (the key
// changed on the service, not yet on the platform) the platform keeps handing out the old URL:
// without a floor, every lyrics lookup of every companion would ask it again.
const MIN_FORCED_REFRESH_MS = 10 * 60 * 1000;

let _servers = [];          // [{ name, url, auth: 'path'|'bearer' }]
let _refreshAt = 0;         // when to ask the platform again (0 = at the first use)
let _inflight = null;
let _fetcher = null;        // test seam: async () => ({ status, body })
let _lastForcedAt = -Infinity;
let _now = Date.now;        // test seam
let _token = null;          // test seam: () => string

function _defaultFetcher() {
  // Lazy: tftClient pulls in the settings store; tests inject a fetcher instead.
  const tftClient = require('../textfromtrack/tftClient');
  if (!tftClient.getEffectiveToken()) return Promise.resolve(null);
  return tftClient.getLyricsServers();
}

function _valid(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter(s => s && typeof s.url === 'string' && /^https:\/\/[^/?#]+(\/[^?#]*)?$/.test(s.url))
    .map(s => ({
      name: String(s.name || 'TFT-LYRICS-API'),
      url: s.url.replace(/\/+$/, ''),
      auth: s.auth === 'bearer' ? 'bearer' : 'path',
    }));
}

async function _refresh() {
  try {
    const res = await (_fetcher || _defaultFetcher)();
    if (!res) {                                  // no TFT token configured
      _servers = [];
      _refreshAt = _now() + RETRY_AFTER_FAILURE_MS;
      return;
    }
    _servers = _valid(res.body && res.body.servers);
    const ttlS = Number(res.body && res.body.refresh_after_s);
    _refreshAt = _now() + (Number.isFinite(ttlS) && ttlS > 0 ? ttlS * 1000 : DEFAULT_TTL_MS);
    logger.info({ count: _servers.length, names: _servers.map(s => s.name) }, 'TFT lyrics servers refreshed');
  } catch (err) {
    // A 401/403 means this token gets none: drop what we had. A network error keeps it.
    const status = err && err.details && err.details.http_status;
    if (status === 401 || status === 403) _servers = [];
    _refreshAt = _now() + RETRY_AFTER_FAILURE_MS;
    logger.info({ err: err.message, status }, 'TFT lyrics servers not refreshed; keeping the previous list');
  }
}

/** Ask the platform now if due. Resolves when done; callers on the request path don't wait. */
function refreshIfDue() {
  if (_now() < _refreshAt) return Promise.resolve();
  if (!_inflight) _inflight = _refresh().finally(() => { _inflight = null; });
  return _inflight;
}

/** The managed server URLs, in order. Never blocks: a due refresh runs in the background. */
function getUrls() {
  refreshIfDue();
  return _servers.map(s => s.url);
}

/**
 * The Authorization header for a request to base: `Bearer <TFT token>` when the platform handed
 * base out with auth "bearer", else null. Never for any other server (the user's mirror, lrclib.net).
 * INTERNAL: the value is the user's token; never log it.
 */
function authHeaderFor(base) {
  if (!_servers.some(s => s.url === base && s.auth === 'bearer')) return null;
  const token = _token ? _token() : require('../textfromtrack/tftClient').getEffectiveToken();
  return token ? `Bearer ${token}` : null;
}

/** For the UI and logs: the name and the host, never the path (the key). */
function describe() {
  return _servers.map(s => ({ name: s.name, label: `${new URL(s.url).host}/…` }));
}

function isManaged(base) {
  return _servers.some(s => s.url === base);
}

/**
 * A managed server answered as if its key were wrong (rotated): ask the platform again, at most
 * once per MIN_FORCED_REFRESH_MS.
 * @returns {boolean} whether a refresh was scheduled
 */
function refreshSoon() {
  if (_now() - _lastForcedAt < MIN_FORCED_REFRESH_MS) return false;
  _lastForcedAt = _now();
  _refreshAt = 0;
  return true;
}

/**
 * The TFT token was saved, replaced or cleared: what the old one was handed out is no longer ours
 * to use. Drop it at once and ask the platform with the new token (no token = nothing).
 * @returns {Promise<void>}
 */
function tokenChanged() {
  _servers = [];
  _refreshAt = 0;
  _lastForcedAt = -Infinity;
  // A refresh still running for the old token would put its servers back: start ours after it.
  return (_inflight || Promise.resolve()).then(() => { _refreshAt = 0; return refreshIfDue(); });
}

function _resetForTests(fetcher = null) {
  _servers = []; _refreshAt = 0; _inflight = null; _fetcher = fetcher; _lastForcedAt = -Infinity;
}
function _setTokenForTests(fn) { _token = fn; }
function _setFetcherForTests(fetcher) { _fetcher = fetcher; }
function _setNowForTests(fn) { _now = fn || Date.now; }

module.exports = {
  getUrls, describe, isManaged, authHeaderFor, refreshIfDue, refreshSoon, tokenChanged, MIN_FORCED_REFRESH_MS,
  _resetForTests, _setFetcherForTests, _setNowForTests, _setTokenForTests,
};
