'use strict';

// Servers handed out by the TextFromTrack platform (TFT-LYRICS-API): where they go in the list,
// that their key never reaches a label, the UI view or a log, and how a rotated key is picked up.

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tft-managed-servers-'));
process.env.TFT_USER_DATA_DIR = tmpDir;

const { test, describe, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const http = require('node:http');
const https = require('node:https');

let answers = {};
let calls = [];
let sentAuth = {};   // host -> Authorization header of the last request to it (undefined: none)
function fakeGet(scheme) {
  return (url, opts, cb) => {
    const { host } = new URL(url);
    calls.push(`${scheme} ${host}`);
    sentAuth[host] = opts && opts.headers ? opts.headers.Authorization : undefined;
    const a = (answers[host] || []).shift() || { status: 500, body: {} };
    const req = new EventEmitter();
    req.destroy = () => {};
    setImmediate(() => {
      const res = new EventEmitter();
      res.statusCode = a.status;
      res.headers = a.headers || {};
      cb(res);
      res.emit('data', Buffer.from(a.raw ?? JSON.stringify(a.body)));
      res.emit('end');
    });
    return req;
  };
}
http.get = fakeGet('http');
https.get = fakeGet('https');

const config = require('../../src/config');
const userSettings = require('../../src/settings/userSettings');
const managed = require('../../src/lyrics/tftLyricsServers');
const client = require('../../src/lyrics/lrclibClient');

const KEY = '0123456789abcdef0123456789abcdef0123456789abcdef';
const TFT_HOST = 'lyrics.example.test';
const TFT = `https://${TFT_HOST}/${KEY}`;
const MIRROR = 'http://192.168.2.57:3300';
const USER_TOKEN = 'tft_user_token_0123456789abcdef';
const TFT_PUBLIC = `https://${TFT_HOST}`;
const LRCLIB = 'https://lrclib.net';
const synced = id => ({ status: 200, body: { id, syncedLyrics: '[00:01.00]x' } });
const notFound = { status: 404, body: { name: 'TrackNotFound' } };

let fetches = 0;
function platformGives(servers, ttlS = 86400) {
  managed._resetForTests(async () => { fetches += 1; return { status: 200, body: { servers, refresh_after_s: ttlS } }; });
}

beforeEach(async () => {
  answers = {}; calls = []; fetches = 0; sentAuth = {};
  managed._setTokenForTests(() => USER_TOKEN);
  config.lrclibUrls = [];
  userSettings.set({ lrclib_urls: [] });
  client.clearCooldowns();
  platformGives([{ name: 'TFT-LYRICS-API', url: TFT }]);
  await managed.refreshIfDue();
});

after(() => fs.rmSync(tmpDir, { recursive: true, force: true }));

describe('serverLabel never shows a path', () => {
  test('host only, with an ellipsis when there is a path', () => {
    assert.equal(client.serverLabel(TFT), `${TFT_HOST}/…`);
    assert.equal(client.serverLabel('https://example.com/lrclib'), 'example.com/…');
    assert.equal(client.serverLabel(MIRROR), '192.168.2.57:3300');
    assert.equal(client.serverLabel(LRCLIB), 'lrclib.net');
  });
});

describe('where the managed server goes', () => {
  test('default list: TFT-LYRICS-API, then lrclib.net', () => {
    assert.deepEqual(client.getServers().urls, [TFT, LRCLIB]);
  });

  test('home: mirror, then TFT-LYRICS-API, then lrclib.net', () => {
    userSettings.set({ lrclib_urls: [MIRROR, LRCLIB] });
    assert.deepEqual(client.getServers().urls, [MIRROR, TFT, LRCLIB]);
  });

  test('a list without lrclib.net gets it at the end', () => {
    config.lrclibUrls = [MIRROR];
    assert.deepEqual(client.getServers(), { urls: [MIRROR, TFT], source: 'env' });
  });

  test('no token or nothing handed out: the list is the user\'s own', async () => {
    managed._resetForTests(async () => null);
    await managed.refreshIfDue();
    assert.deepEqual(client.getServers(), { urls: [LRCLIB], source: 'default' });
    platformGives([]);
    await managed.refreshIfDue();
    assert.deepEqual(client.getServers().urls, [LRCLIB]);
  });

  test('only https URLs are taken from the platform', async () => {
    platformGives([{ name: 'x', url: `http://${TFT_HOST}/${KEY}` }]);
    await managed.refreshIfDue();
    assert.deepEqual(client.getServers().urls, [LRCLIB]);
  });
});

describe('the key never leaves the process', () => {
  test('describeServers: own list plus name and host', () => {
    userSettings.set({ lrclib_urls: [MIRROR, LRCLIB] });
    const view = client.describeServers();
    assert.deepEqual(view, {
      urls: [MIRROR, LRCLIB], source: 'user_settings',
      managed: [{ name: 'TFT-LYRICS-API', label: `${TFT_HOST}/…` }],
    });
    assert.ok(!JSON.stringify(view).includes(KEY));
  });

  test('an error naming every server shows hosts only', async () => {
    answers[TFT_HOST] = [{ status: 500, body: {} }];
    answers['lrclib.net'] = [{ status: 500, body: {} }];
    await assert.rejects(client.lrclibGet('/api/get/7'), (err) => {
      assert.ok(!err.message.includes(KEY), err.message);
      assert.match(err.message, new RegExp(`${TFT_HOST}/…`));
      return true;
    });
  });
});

describe('lookups use it', () => {
  test('a mirror miss is answered by TFT-LYRICS-API before lrclib.net', async () => {
    userSettings.set({ lrclib_urls: [MIRROR, LRCLIB] });
    answers['192.168.2.57:3300'] = [notFound];
    answers[TFT_HOST] = [synced(7)];
    const r = await client.lrclibGet('/api/get/7');
    assert.equal(r.body.id, 7);
    assert.deepEqual(calls, ['http 192.168.2.57:3300', `https ${TFT_HOST}`]);
  });
});

describe('refresh', () => {
  test('not asked again before refresh_after_s', async () => {
    client.getServers(); client.getServers();
    await managed.refreshIfDue();
    assert.equal(fetches, 1);
  });

  test('a plain-text 404 (wrong key) makes it ask the platform again', async () => {
    answers[TFT_HOST] = [{ status: 404, raw: 'not found' }];
    answers['lrclib.net'] = [synced(7)];
    await client.lrclibGet('/api/get/7');
    await managed.refreshIfDue();
    assert.equal(fetches, 2);
  });

  test('a network error keeps the server; a 401 or 403 drops it', async () => {
    managed._setFetcherForTests(async () => { throw Object.assign(new Error('offline'), { details: {} }); });
    managed.refreshSoon();
    await managed.refreshIfDue();
    assert.deepEqual(client.getServers().urls, [TFT, LRCLIB]);

    managed._setFetcherForTests(async () => {
      throw Object.assign(new Error('Unauthorized'), { details: { http_status: 401 } });
    });
    managed.tokenChanged();
    await managed.refreshIfDue();
    assert.deepEqual(client.getServers().urls, [LRCLIB]);
  });

  test('a stale key costs one platform call per 10 minutes, not one per lookup', async () => {
    let now = Date.now();
    managed._setNowForTests(() => now);
    try {
      for (let i = 0; i < 20; i++) {
        answers[TFT_HOST] = [{ status: 404, raw: 'not found' }];
        answers['lrclib.net'] = [synced(i)];
        await client.lrclibGet(`/api/get/${i}`);
        await managed.refreshIfDue();
      }
      assert.equal(fetches, 2, 'the first refresh, then one forced by the wrong key');

      now += managed.MIN_FORCED_REFRESH_MS;
      answers[TFT_HOST] = [{ status: 404, raw: 'not found' }];
      answers['lrclib.net'] = [synced(99)];
      await client.lrclibGet('/api/get/99');
      await managed.refreshIfDue();
      assert.equal(fetches, 3, 'ten minutes later it may ask again');
    } finally {
      managed._setNowForTests(null);
    }
  });
});

describe('the TFT token changes', () => {
  test('clearing it stops using what the old token was given, at once', async () => {
    managed._setFetcherForTests(async () => null); // no token any more
    const done = managed.tokenChanged();
    assert.deepEqual(client.getServers().urls, [LRCLIB], 'dropped before the platform answers');
    await done;
    assert.deepEqual(client.getServers().urls, [LRCLIB]);
    assert.deepEqual(managed.describe(), []);
  });

  test('a new token is asked for its servers at once, not at the next daily refresh', async () => {
    const OTHER = `https://${TFT_HOST}/fedcba9876543210fedcba9876543210`;
    managed._setFetcherForTests(async () => ({ status: 200, body: { servers: [{ name: 'TFT-LYRICS-API', url: OTHER }] } }));
    await managed.tokenChanged();
    assert.deepEqual(client.getServers().urls, [OTHER, LRCLIB]);
  });

  test('a refresh still running for the old token cannot put its servers back', async () => {
    let release;
    managed._setFetcherForTests(() => new Promise((r) => { release = r; }));
    managed.refreshSoon();
    const old = managed.refreshIfDue();             // in flight, old token
    managed._setFetcherForTests(async () => null);  // the new state: no token
    const done = managed.tokenChanged();
    release({ status: 200, body: { servers: [{ name: 'TFT-LYRICS-API', url: TFT }] } });
    await old;
    await done;
    assert.deepEqual(client.getServers().urls, [LRCLIB]);
  });
});

describe('auth "bearer": the user\'s own token, to that server only', () => {
  beforeEach(async () => {
    platformGives([{ name: 'TFT-LYRICS-API', url: TFT_PUBLIC, auth: 'bearer' }]);
    await managed.refreshIfDue();
  });

  test('the token goes to TFT-LYRICS-API, never to the mirror or lrclib.net', async () => {
    userSettings.set({ lrclib_urls: [MIRROR, LRCLIB] });
    assert.deepEqual(client.getServers().urls, [MIRROR, TFT_PUBLIC, LRCLIB]);
    answers['192.168.2.57:3300'] = [notFound];
    answers[TFT_HOST] = [notFound];
    answers['lrclib.net'] = [synced(7)];
    await client.lrclibGet('/api/get/7');
    assert.equal(sentAuth[TFT_HOST], `Bearer ${USER_TOKEN}`);
    assert.equal(sentAuth['192.168.2.57:3300'], undefined);
    assert.equal(sentAuth['lrclib.net'], undefined);
  });

  test('auth "path" or missing: no token sent, as before', async () => {
    platformGives([{ name: 'TFT-LYRICS-API', url: TFT }]);
    await managed.refreshIfDue();
    answers[TFT_HOST] = [synced(7)];
    await client.lrclibGet('/api/get/7');
    assert.equal(sentAuth[TFT_HOST], undefined);
    platformGives([{ name: 'TFT-LYRICS-API', url: TFT, auth: 'something-else' }]);
    await managed.refreshIfDue();
    assert.equal(managed.authHeaderFor(TFT), null);
  });

  test('no token configured: no header', () => {
    managed._setTokenForTests(() => '');
    assert.equal(managed.authHeaderFor(TFT_PUBLIC), null);
  });

  test('the same URL typed by the user still gets the token (the platform handed it out for it)', async () => {
    userSettings.set({ lrclib_urls: [TFT_PUBLIC, LRCLIB] });
    answers[TFT_HOST] = [synced(7)];
    await client.lrclibGet('/api/get/7');
    assert.equal(sentAuth[TFT_HOST], `Bearer ${USER_TOKEN}`);
  });

  test('the token is in no error message and no UI view', async () => {
    answers[TFT_HOST] = [{ status: 401, raw: 'invalid token' }];
    answers['lrclib.net'] = [{ status: 500, body: {} }];
    await assert.rejects(client.lrclibGet('/api/get/7'), (err) => {
      assert.ok(!err.message.includes(USER_TOKEN), err.message);
      return true;
    });
    assert.ok(!JSON.stringify(client.describeServers()).includes(USER_TOKEN));
  });

  test('a 401 asks the platform again (token revoked or unverified)', async () => {
    const before = fetches;
    answers[TFT_HOST] = [{ status: 401, raw: 'invalid token' }];
    answers['lrclib.net'] = [synced(7)];
    await client.lrclibGet('/api/get/7');
    await managed.refreshIfDue();
    assert.equal(fetches, before + 1);
  });

  test('daily limit (429): lrclib.net answers, and TFT-LYRICS-API is skipped until Retry-After', async () => {
    answers[TFT_HOST] = [{ status: 429, raw: 'daily limit reached', headers: { 'retry-after': '3600' } }];
    answers['lrclib.net'] = [synced(7), synced(8)];
    assert.equal((await client.lrclibGet('/api/get/7')).body.id, 7);
    calls = [];
    assert.equal((await client.lrclibGet('/api/get/8')).body.id, 8);
    assert.deepEqual(calls, ['https lrclib.net'], 'not asked again before Retry-After');
    client.clearCooldowns();
    answers[TFT_HOST] = [synced(9)];
    assert.equal((await client.lrclibGet('/api/get/9')).body.id, 9, '"Retry" asks it again');
  });

  test('daily limit (429) when TFT-LYRICS-API is last: asked once, not retried', async () => {
    config.lrclibUrls = [MIRROR]; // no lrclib.net: TFT-LYRICS-API goes last
    assert.deepEqual(client.getServers().urls, [MIRROR, TFT_PUBLIC]);
    answers['192.168.2.57:3300'] = [notFound];
    answers[TFT_HOST] = [{ status: 429, raw: 'daily limit reached', headers: { 'retry-after': '3600' } }];
    await assert.rejects(client.lrclibGet('/api/get/7'));
    assert.deepEqual(calls, ['http 192.168.2.57:3300', `https ${TFT_HOST}`]);
  });
});

describe('POST /api/tft/config', () => {
  test('saving or clearing the token in the UI drops the old servers', async () => {
    const express = require('express');
    const routes = require('../../src/api/textfromtrackRoutes');
    const app = express();
    app.use(express.json());
    app.use('/api/tft', routes);
    const server = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
    try {
      assert.deepEqual(client.getServers().urls, [TFT, LRCLIB]);
      managed._setFetcherForTests(async () => null);
      // The real http.get is replaced above for the lyrics servers: use fetch for the request.
      const res = await fetch(`http://127.0.0.1:${server.address().port}/api/tft/config`, {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ tft_token: '' }),
      });
      assert.equal(res.status, 200);
      assert.deepEqual(client.getServers().urls, [LRCLIB]);
    } finally {
      server.close();
    }
  });
});
