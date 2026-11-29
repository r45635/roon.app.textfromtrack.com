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
function fakeGet(scheme) {
  return (url, opts, cb) => {
    const { host } = new URL(url);
    calls.push(`${scheme} ${host}`);
    const a = (answers[host] || []).shift() || { status: 500, body: {} };
    const req = new EventEmitter();
    req.destroy = () => {};
    setImmediate(() => {
      const res = new EventEmitter();
      res.statusCode = a.status;
      res.headers = {};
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
const LRCLIB = 'https://lrclib.net';
const synced = id => ({ status: 200, body: { id, syncedLyrics: '[00:01.00]x' } });
const notFound = { status: 404, body: { name: 'TrackNotFound' } };

let fetches = 0;
function platformGives(servers, ttlS = 86400) {
  managed._resetForTests(async () => { fetches += 1; return { status: 200, body: { servers, refresh_after_s: ttlS } }; });
}

beforeEach(async () => {
  answers = {}; calls = []; fetches = 0;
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
    managed.refreshSoon();
    await managed.refreshIfDue();
    assert.deepEqual(client.getServers().urls, [LRCLIB]);
  });
});
