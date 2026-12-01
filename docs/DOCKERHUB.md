# TextFromTrack Roon Companion

**Synced lyrics for everything Roon plays — line by line, in time with the music, on any screen in the house.**

<img src="https://raw.githubusercontent.com/r45635/roon.app.textfromtrack.com/main/docs/media/clips/karaoke.gif" width="640" alt="Lyrics highlighted line by line, in time with the music">

A small Node service and web UI that pairs with your Roon Core and shows synced lyrics for
whatever a zone plays — Qobuz, TIDAL, radio or local files. Click a line and Roon jumps there,
nudge the timing, go full screen, or turn a phone, tablet or TV browser into a lyrics display
(each screen follows its own zone). See what plays next, with its lyrics fetched in advance, and
browse Roon's playlists, radio and genres from the same page. Lyrics come from
[LRCLIB](https://lrclib.net); no music folder and no account needed.

Images: `r45635/roon-companion` (Docker Hub) and `ghcr.io/r45635/roon-companion` — **amd64 and arm64**.

## Run it

```bash
docker run -d --name roon-companion --network host --restart unless-stopped \
  -v "$PWD/data:/app/src/storage" r45635/roon-companion
```

Then in Roon: **Settings → Extensions → TextFromTrack Roon Companion → Enable**, and open
`http://<host>:3888`. The phone icon in the top bar shows QR codes for your phone and for a
full-screen lyrics display.

With Compose, use the [docker-compose.yml](https://github.com/r45635/roon.app.textfromtrack.com/blob/main/docker-compose.yml).

- **Linux / NAS:** keep `--network host` — Roon's discovery needs it.
- **Docker Desktop (Mac / Windows):** use `-p 3888:3888` and set `ROON_CORE_HOST` to your Core's IP.

## Options

| Variable | What it does |
|---|---|
| `ROON_ENABLED=false` | A lyrics server and nothing else, for screens that reach Roon themselves (a [TFT Panel](https://r45635.github.io/tft-panel/) in direct mode): no pairing, nothing to enable in Roon |
| `LRCLIB_URLS` | Your own LRCLIB mirror(s) before the public service, comma-separated: `http://192.168.1.30:3300,https://lrclib.net` |
| `ROON_CORE_HOST` | Connect to this Core directly instead of discovering it (needed without host networking) |
| `ACCESS_TOKEN` | Require a token from other devices: open `http://<host>:3888/?access_token=…` once on each |
| `UPDATE_CHECK=false` | Never ask GitHub whether a newer release exists |
| `ALLOWED_HOSTS` | Your domain, when behind a reverse proxy |
| `MUSIC_ROOTS` + a music volume | Only if you want it to write lyrics into your files (mount `:rw`) |
| `TFT_TOKEN` | Your [TextFromTrack](https://app.textfromtrack.com) token: the companion also asks TFT-LYRICS-API, TextFromTrack's copy of the LRCLIB database, after your mirrors and before lrclib.net (AI lyrics: coming soon). Anyone can open a free TextFromTrack account: verify the address, then create a token with the Lyrics scope (250 lookups a day; new accounts need companion v0.8.2 or later). |

Every variable: [development guide](https://github.com/r45635/roon.app.textfromtrack.com/blob/main/docs/DEVELOPMENT.md#environment-variables).

## Your library, if you want

Mount your music folder and the companion can also write `.lrc` files or embed lyrics in MP3 / FLAC
tags (other tags and artwork kept), fill your whole library from LRCLIB in one batch, and let you
sync lyrics yourself.

## A screen of its own

[TFT Panel](https://r45635.github.io/tft-panel/) — open firmware for 7" touch screens — shows the
lyrics and controls next to your hi-fi, using this companion on your network. A panel that reaches
Roon on its own only needs the words: run this image with `ROON_ENABLED=false` and it is a lyrics
server, with nothing to enable in Roon. Mount your music and the panel gets your own `.lrc` files
and tags; the songs it asked for are listed on the companion's page, to be corrected there.

## Links

[GitHub](https://github.com/r45635/roon.app.textfromtrack.com) ·
[Quick start](https://github.com/r45635/roon.app.textfromtrack.com/blob/main/docs/quickstart.md) ·
[Player guide](https://github.com/r45635/roon.app.textfromtrack.com/blob/main/docs/guide/player.md) ·
[Desktop apps](https://github.com/r45635/roon.app.textfromtrack.com/releases/latest) ·
[TFT Panel](https://r45635.github.io/tft-panel/) ·
[Issues](https://github.com/r45635/roon.app.textfromtrack.com/issues)

MIT licensed. Not affiliated with Roon Labs.
<sub>Clip music: "The Nest" by Josh Woodward, CC BY 4.0 — joshwoodward.com.</sub>
