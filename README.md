<div align="center">

# TextFromTrack Roon Companion

**Roon plays it. You sing along — synced lyrics for everything Roon plays.**

<img src="docs/media/clips/karaoke.gif" width="640" alt="Lyrics highlighted line by line, in time with the music">

[![Release](https://img.shields.io/github/v/release/r45635/roon.app.textfromtrack.com?color=3fae5a)](https://github.com/r45635/roon.app.textfromtrack.com/releases/latest)
[![Docker pulls](https://img.shields.io/docker/pulls/r45635/roon-companion?color=2496ed)](https://hub.docker.com/r/r45635/roon-companion)
![macOS · Windows · Linux · Docker](https://img.shields.io/badge/macOS%20·%20Windows%20·%20Linux%20·%20Docker-lightgrey)
[![License: MIT](https://img.shields.io/badge/license-MIT-8bd17c)](LICENSE)

</div>

Roon shows you the album, the credits, the reviews — but not the words as they're sung.
**TextFromTrack Roon Companion follows a Roon zone and shows the lyrics line by line, in time
with the music**: Qobuz, TIDAL, radio or your own files. Click a line and Roon jumps there.
Put the lyrics full screen, on your phone, or on a tablet on the shelf.

**Nothing to set up.** No music folder, no account: install it, enable it in Roon, press play.

## Get it

| | |
|---|---|
| **Mac** | [Apple Silicon `.dmg`](https://github.com/r45635/roon.app.textfromtrack.com/releases/latest) · [Intel `.dmg`](https://github.com/r45635/roon.app.textfromtrack.com/releases/latest) |
| **Windows** | [Installer `.exe`](https://github.com/r45635/roon.app.textfromtrack.com/releases/latest) |
| **Linux** | [`.AppImage` or `.deb`](https://github.com/r45635/roon.app.textfromtrack.com/releases/latest) |
| **NAS / server** | Docker, amd64 and arm64 — see below |

```bash
docker run -d --name roon-companion --network host --restart unless-stopped \
  -v "$PWD/data:/app/src/storage" ghcr.io/r45635/roon-companion
```

<sub>Or `docker compose up -d` with the [docker-compose.yml](docker-compose.yml). The image is also on Docker Hub: `r45635/roon-companion`.</sub>

Then in Roon: **Settings → Extensions → TextFromTrack Roon Companion → Enable**, and open
`http://localhost:3888`. Five minutes, step by step: **[quick start](docs/quickstart.md)** ·
[en français](docs/quickstart.fr.md)

---

## Lyrics that follow the music

<table>
<tr>
<td width="50%" align="center"><img src="docs/media/clips/seek.gif" width="360" alt="Clicking a line makes Roon jump there"></td>
<td width="50%" align="center"><img src="docs/media/clips/timing.gif" width="360" alt="Shifting the lyrics by half a second"></td>
</tr>
<tr>
<td><b>Click any line</b> and Roon seeks there. The highlighted line glides along with the song,
instrumental breaks show as ♪.</td>
<td><b>A version runs early or late?</b> Nudge the timing by half a second; it's remembered for
that track. Wrong lyrics? <b>Other versions</b> lets you pick another.</td>
</tr>
</table>

Lyrics come from [LRCLIB](https://lrclib.net), a free community database. They're fetched the
moment a track starts and kept, so the next play is instant. Copy them, or download a `.lrc`.

## Full screen, phone, tablet, TV

<table>
<tr>
<td width="50%" align="center"><img src="docs/media/clips/fullscreen.gif" width="360" alt="Full-screen lyrics over the blurred cover"></td>
<td width="50%" align="center"><img src="docs/media/clips/phone-tv.gif" width="360" alt="Lyrics on a phone and a tablet"></td>
</tr>
<tr>
<td><b>Press F</b>: big lines over the blurred cover, with the transport at hand.</td>
<td><b>Scan a QR code</b> to get the app on your phone, or turn a tablet or a TV browser into a
lyrics display. Each screen follows its own zone and stays awake.</td>
</tr>
</table>

## A lyrics screen of its own: TFT Panel

<img src="docs/media/panel/tft-panel.jpg" width="640" alt="TFT Panel: synced lyrics on a 7-inch touch screen, with the cover, title and progress">

**[TFT Panel](https://r45635.github.io/tft-panel/)** turns a 7" touch screen into a remote that
sits next to your hi-fi: the words scroll in time with the music over the blurred cover, a swipe
shows the album art, and a tap gives play, skip, volume, the zone to follow and your whole library.
It's free, open-source firmware that installs from Chrome or Edge with a USB-C cable, sets itself
up from your phone with two QR codes, and updates over Wi-Fi.

A panel can take what is playing from this companion, which also finds and ranks the lyrics — keep
it running and the panel finds it by itself. The desktop app is that server only while it runs:
quit it, or let the laptop sleep, and your screens lose their words (new installs start it at
login; for always-on, run the container). A panel can also reach Roon on its own; then it still
wants a lyrics server, and this companion is one. **Run it with `ROON_ENABLED=false`** and it never
pairs with Roon at all: no extension to enable, just the words, from your own `.lrc` files and
tags, your mirror or LRCLIB — and the songs your panels asked for show up on its page, where a wrong
lyric is fixed in two clicks. [Website](https://r45635.github.io/tft-panel/) ·
[install from your browser](https://r45635.github.io/tft-panel/install.html) ·
[source](https://github.com/r45635/tft-panel) ·
[media kit](https://r45635.github.io/tft-panel/media-kit.html)

<sub>Picture from the panel's showcase mode: the song, lyrics and cover are invented.</sub>

## A remote for every zone

<img align="right" src="docs/media/en/player-zones.png" width="380" alt="Zone menu with covers, states and volumes">

The player mirrors the zone you follow: cover, progress, volume (dB or steps), shuffle and
repeat. Open the zone menu to see what every zone plays, switch, **transfer the queue** or
**group speakers**. **Up next** shows the zone's queue, with the next tracks' lyrics fetched in
advance; the **Roon library** card searches or browses Roon (playlists, radio, genres), and the
companion has its own page in Roon's settings (web address, default zone). Light or dark theme,
keyboard and touch friendly.

<br clear="right">

## Your library, if you want

Point the companion at your music folder and it does more:

- **Write lyrics into your files** — a `.lrc` next to the track, or embedded in MP3 / FLAC tags
  (every other tag and the artwork are kept, with an optional backup).
- **Fill your whole library** from LRCLIB in one batch, without ever replacing lyrics you have.
- **Sync lyrics yourself**: press Space on each line while Roon plays.
- **TFT-LYRICS-API** (since v0.8.0). With a TextFromTrack token, the companion also asks
  TextFromTrack's daily-updated copy of the LRCLIB database, after your own mirrors and before
  lrclib.net ([how](docs/lyrics-database.md)). Anyone can open a free TextFromTrack account: verify the address, then create a token with the Lyrics scope (250 lookups a day; new accounts need companion v0.8.2 or later).
- **AI lyrics — coming soon.** For songs no one has transcribed, [TextFromTrack](https://app.textfromtrack.com)
  will listen to the file and write synced lyrics. The service is still in development; the
  integration is already in the app.

<img src="docs/media/clips/library-batch.gif" width="560" alt="Filling a library with lyrics from LRCLIB">

[How it works →](docs/guide/library.md)

## Private and local

- **It runs on your machine or your NAS**, next to your Roon Core. No account, no cloud of its own.
- **Only the track's title, artist, album and length** go to LRCLIB (lrclib.net, the mirrors
  you list, and TFT-LYRICS-API if you set a TextFromTrack token) to find lyrics — for the playing track and the next three in the queue. Your files go
  to TextFromTrack only if you use AI lyrics (coming soon).
- **Screenshot mode** replaces your Core, zone and speaker names, account and folders with neutral
  ones, to share screenshots and bug reports safely. Every picture here was taken with it.
- Other devices can be asked for an **access token**; the update check can be turned off.

---

## User guide

| | |
|---|---|
| 🚀 **Quick start** | [Five minutes to synced lyrics](docs/quickstart.md) · [en français](docs/quickstart.fr.md) |
| 🎤 **The player** | [Lyrics, timing, versions, full screen, phone / tablet / TV, zones](docs/guide/player.md) · [en français](docs/guide/player.fr.md) |
| 🗄️ **Lyrics at home** | [The local cache and your own LRCLIB mirror](docs/lyrics-database.md) · [en français](docs/lyrics-database.fr.md) |
| 📚 **Your library** | [Lyrics in your own files](docs/guide/library.md) · [en français](docs/guide/library.fr.md) — music folder, whole-library fill, LRC editor, tags, AI lyrics (soon) |
| 📦 **Install in depth** | [Installation guide](docs/install.md) — Docker on a NAS, Node.js, every option |
| ❓ **Questions** | [FAQ](docs/faq.md) · [en français](docs/faq.fr.md) — rare songs, Roon ARC, macOS prompts, what leaves your network |
| 🩺 **Something's off?** | [Troubleshooting](docs/quickstart.md#doesnt-work) · [open an issue](https://github.com/r45635/roon.app.textfromtrack.com/issues) |

## Good to know

- **Requirements:** a Roon 2.x Core, and the companion on the same network (or `ROON_CORE_HOST`
  pointing at the Core). None as a lyrics server for screens (`ROON_ENABLED=false`).
- **Lyrics coverage:** LRCLIB is community-built — most popular songs are there, rare ones may not be.
- **lrclib.net overloaded?** Settings → **Lyrics Sources** takes an ordered list of LRCLIB servers:
  put a mirror you run (its server is open source, its database a public download) before
  lrclib.net, and lookups fall back from one to the next —
  [run your own mirror, step by step](docs/lyrics-database.md#2-your-own-lrclib-mirror).
- **macOS:** the app isn't notarized yet — the first launch needs *Open Anyway* in System Settings →
  Privacy & Security, then *Allow* for Local Network access.
- **Languages:** English and French.
- **A dedicated screen?** [TFT Panel](https://r45635.github.io/tft-panel/) — open firmware for three
  7" touch screens. It can run on this companion, or reach Roon itself and use this companion for
  the lyrics alone (`ROON_ENABLED=false`: a lyrics server, nothing to enable in Roon).
- **Which version is this?** Settings → **About**: version, build, update status and the links
  to this page — quote the version and build in a bug report.
- **Settings for Docker and servers:** [every environment variable](docs/DEVELOPMENT.md#environment-variables).
- **Not affiliated with Roon Labs.** Roon is a trademark of Roon Labs.

<sub>Curious how it works, or want to hack on it? Node.js + React + Electron —
**[the development guide](docs/DEVELOPMENT.md)**: architecture, running from source, API, roadmap.</sub>

## Author

Made by **Vincent Cruvellier** ([@r45635](https://github.com/r45635)). Ideas and bug reports are
welcome — open an [issue](https://github.com/r45635/roon.app.textfromtrack.com/issues).

**Like it?** A ⭐ helps other Roon listeners find it — or share it on
[X](https://twitter.com/intent/tweet?text=TextFromTrack%20Roon%20Companion%3A%20synced%20lyrics%20for%20everything%20Roon%20plays%20%E2%80%94%20line%20by%20line%2C%20full%20screen%2C%20on%20your%20phone%20or%20TV.%20Free%20and%20open%20source.&url=https%3A//github.com/r45635/roon.app.textfromtrack.com),
[Bluesky](https://bsky.app/intent/compose?text=TextFromTrack%20Roon%20Companion%3A%20synced%20lyrics%20for%20everything%20Roon%20plays%20%E2%80%94%20line%20by%20line%2C%20full%20screen%2C%20on%20your%20phone%20or%20TV.%20Free%20and%20open%20source.%20https%3A//github.com/r45635/roon.app.textfromtrack.com),
[Reddit](https://www.reddit.com/submit?url=https%3A//github.com/r45635/roon.app.textfromtrack.com&title=TextFromTrack%20Roon%20Companion%20%E2%80%94%20synced%20lyrics%20for%20everything%20Roon%20plays%20%28free%2C%20open%20source%29) or
[LinkedIn](https://www.linkedin.com/sharing/share-offsite/?url=https%3A//github.com/r45635/roon.app.textfromtrack.com).
Writing about it? Pictures, clips and descriptions are in the [press kit](docs/PRESS.md).

## License

MIT — see [LICENSE](LICENSE). © 2025–2026 Vincent Cruvellier.

<sub>Screenshots and clips show songs by Josh Woodward — "The Nest", "My Favorite Regret", "Wake Up" —
licensed CC BY 4.0, free download at [joshwoodward.com](https://www.joshwoodward.com/).</sub>
