# TextFromTrack Roon Companion — Install Guide

---

## Table of Contents

- [Download](#download)
- [Requirements](#requirements)
- [Installation](#installation)
  - [macOS](#macos)
  - [Windows](#windows)
  - [Linux](#linux)
- [First Launch](#first-launch)
- [Docker (headless)](#docker-recommended-for-headless-installs)
- [Self-Hosted (VPS / NAS)](#self-hosted-install-vps--nas--server)
- [Updates](#updates)
- [FAQ](#faq)

---

## Download

All builds are published automatically from the [GitHub Releases page](https://github.com/r45635/roon.app.textfromtrack.com/releases).

| Platform | Format | Notes |
|---|---|---|
| **macOS** | `.dmg` / `.zip` | macOS 13 Ventura or later · Apple Silicon (`-arm64.dmg`) or Intel (`.dmg`) |
| **Windows** | `.exe` installer / portable `.exe` | Windows 10 or later · x64 |
| **Linux** | `.AppImage` / `.deb` | x86_64 · Debian/Ubuntu |

👉 [**Download the latest release**](https://github.com/r45635/roon.app.textfromtrack.com/releases/latest)

> Not seeing the right version? Browse [all releases on GitHub](https://github.com/r45635/roon.app.textfromtrack.com/releases) including pre-release builds.

---

## Requirements

| Requirement | Details |
|---|---|
| 🎵 **Roon Core** | A running Roon Core on your network (Nucleus, ROCK, or any Roon-supported device). The companion runs on the same machine or any computer on the same local network. Not needed for a [lyrics server only](#lyrics-server-only-no-roon-pairing). |
| 🖥️ **Operating System** | macOS 13 Ventura or later · Windows 10 (1903) or later · Ubuntu 20.04 / Debian 11 or later. The Electron app bundles its own Node.js runtime — no separate install needed. |
| 📂 **Music files** *(optional)* | Only to use your own lyrics and save new ones: local or network-mounted access to the music files Roon serves. Lyrics are written into MP3/FLAC tags, or as a `.lrc` beside other formats. Without it you still get live synced lyrics. |

> **Node.js not required for the desktop app.** Node.js ≥ 22 is only needed if you choose the [self-hosted / server install](#self-hosted-install-vps--nas--server).

---

## Installation

### macOS

1. **Open the `.dmg`** — Double-click the downloaded `.dmg` file. A Finder window opens.
2. **Drag to Applications** — Drag **TextFromTrack Companion.app** into the **Applications** folder shortcut shown in the window.
3. **First launch — allow the app (Gatekeeper)** — The app is not notarized by Apple yet, so macOS blocks the first launch with *"Apple could not verify…"*. Click **Done**, then open *System Settings → Privacy & Security*, scroll down and click **Open Anyway** next to *TextFromTrack Companion*. (On macOS 14 and earlier, right-click the app → **Open** also works.) You only need to do this once.
4. **Allow local network access** — macOS asks *"Allow TextFromTrack Companion to find devices on local networks?"*. Click **Allow**: the app needs it to reach your Roon Core. If you dismissed it, the app shows a reminder (dialog, menu-bar item *Allow Local Network Access…*, banner in the UI) that opens *System Settings → Privacy & Security → Local Network*, where you enable it. *(v0.3.18+; earlier builds were never listed there.)*
5. **Find it in the menu bar** — The app runs as a tray icon in the macOS menu bar (top-right). Click it to open the context menu.

> ⚠️ **"Malware Blocked" with v0.3.13 – v0.3.15 on Apple Silicon?** Those builds shipped Electron 31.7.7's stock executable, which Apple has since revoked (malware reused it), so macOS blocks them. The app itself is not affected — **install v0.3.17 or later**, which is signed on its own, and delete the old copy.

> ⚠️ **"Damaged and can't be opened"?** Run:
> ```bash
> xattr -cr /Applications/TextFromTrack\ Companion.app
> ```

---

### Windows

1. **Run the installer** — Double-click `TextFromTrack Companion Setup X.X.X.exe`. The installer wizard lets you choose the folder (default `%LOCALAPPDATA%\Programs\TextFromTrack Companion`). The portable `.exe` runs without installing.
2. **Allow SmartScreen (first run)** — Windows may show a SmartScreen warning for unsigned software. Click **More info** → **Run anyway**.
3. **Find it in the system tray** — The app starts after install and adds an icon to the Windows system tray (bottom-right, near the clock). Right-click it for the menu.

---

### Linux

#### AppImage

```bash
# Replace with the actual filename
chmod +x TextFromTrack*.AppImage
./TextFromTrack*.AppImage
```

The app runs in the background and adds a tray icon to your desktop environment.

> Optional: install [AppImageLauncher](https://github.com/TheAssassin/AppImageLauncher) for system integration.

#### .deb (Debian/Ubuntu)

```bash
sudo dpkg -i roon-companion-textfromtrack_*.deb
# Fix missing deps if any:
sudo apt-get install -f
```

Then find **TextFromTrack Companion** in your application launcher, or run `roon-companion-textfromtrack` from a terminal.

---

## First Launch

The app starts silently in the tray. Here's how to complete the setup:

1. **Click "Open UI" in the tray menu** — Click the tray icon → **Open UI**. Your default browser opens to `http://localhost:3888`.
2. **Authorize with Roon** — In the **Roon** section of the app, you'll see a "Waiting for authorization" status. On your Roon Core, go to *Settings → Extensions* and enable **TextFromTrack Roon Companion**.
3. **(Optional) Add your music folder** — In *Settings → **Library Settings***, add the folder(s) where your music files live on this machine, then click **Save & Rescan**. Without one you still get live synced lyrics.
4. **(Optional) Add a TextFromTrack API key** — In *Settings → **TextFromTrack API Key***, paste your API token. It gives the companion TFT-LYRICS-API, TextFromTrack's copy of the LRCLIB database, asked after your own mirrors and before lrclib.net; AI transcription for tracks with no lyrics is coming soon. Anyone can open a free TextFromTrack account: verify the address, then create a token with the Lyrics scope (250 lookups a day; new accounts need companion v0.8.2 or later).

> ✅ **Start at Login** is on for a fresh install (since v0.7.1) and lives in the tray menu. Leave it
> on if a screen takes its lyrics from this app: quitting the app, or a laptop that sleeps, silences
> your screens. For always-on, run the container below.

---

## Docker (recommended for headless installs)

The easiest way to run the companion on a NAS, VPS, Raspberry Pi, or any Linux server — no Node.js required, no build step, one command.

Images are published to:
- `ghcr.io/r45635/roon-companion` (GitHub Container Registry)
- `r45635/roon-companion` (Docker Hub)

Requires [Docker Engine](https://docs.docker.com/get-docker/) (Linux) or [Docker Desktop](https://www.docker.com/products/docker-desktop/) (macOS / Windows).

### Quick start

**1. Download `docker-compose.yml`**

```bash
curl -O https://raw.githubusercontent.com/r45635/roon.app.textfromtrack.com/main/docker-compose.yml
```

Or download it directly from the [GitHub repository](https://github.com/r45635/roon.app.textfromtrack.com).

**2. (Optional) Set your music folder and token**

The file works as is. In `docker-compose.yml` you can also:
- Set `TFT_TOKEN`: with it, the companion also asks TFT-LYRICS-API (TextFromTrack's copy of the LRCLIB database, after your mirrors and before lrclib.net); AI lyrics are coming soon. Anyone can open a free TextFromTrack account: verify the address, then create a token with the Lyrics scope (250 lookups a day; new accounts need companion v0.8.2 or later). Without one, leave it empty.
- Mount your music: uncomment `- /path/to/your/music:/music:rw` (left side = the folder on the host) **and** `MUSIC_ROOTS: /music`. `:ro` reads your lyrics but cannot save new ones.

**3. Start**

```bash
docker compose up -d
```

The image is pulled automatically. The UI is available at `http://localhost:3888` (or `http://<server-ip>:3888` from another machine).

**4. Authorize with Roon**

Open the UI, then on your Roon Core go to *Settings → Extensions* and enable **TextFromTrack Roon Companion**.

---

### macOS / Windows Docker Desktop — direct Core connection

Docker Desktop runs containers inside a VM, so multicast and broadcast do not cross to your LAN and Roon's automatic extension discovery (Sood UDP) cannot reach the container (`network_mode: host` is an opt-in beta there, and still only layer 4). Use `ROON_CORE_HOST` to connect directly instead:

```yaml
# In docker-compose.yml:
# 1. Comment out network_mode: host
# 2. Uncomment the ports block
# 3. Set the IP of your Roon Core machine
ROON_CORE_HOST: 192.168.1.10   # ← replace with your Roon Core IP
# ROON_CORE_PORT: 9330         # default; only change it for a legacy Roon 1.x Core (9100)
```

If the extension does not appear in Roon, check the container logs: `Roon direct connect failed` means the Core is not reachable at that IP/port.

### Lyrics server only (no Roon pairing)

If the only thing this companion has to do is give lyrics to a screen that reaches Roon by itself —
a [TFT Panel](https://r45635.github.io/tft-panel/) in direct mode — set:

```yaml
ROON_ENABLED: "false"
```

It then never pairs with Roon and never asks to be enabled in **Settings → Extensions**. Everything
else stays: the lyrics lookups, the `.lrc` cache, your mirror, the web page and the network
announcement, so your panels find it by themselves (since v0.8.1 it withdraws that announcement when
it stops, so a restart leaves no stale entry on the network). `/api/roon/*` answers `503 ROON_DISABLED`.
Since v0.7.1 the announcement also carries the version and `api=get`: a panel that reads it asks
`/api/get` — your files, your corrections, your timing offset — instead of the bare LRCLIB lookup.

Mount your music folder too and a panel gets *your* lyrics: the `.lrc` beside a file and the words
in its tags come first, exactly as in the player. The songs your screens asked for are listed on the
companion's page under **Asked by your screens**, where you can mark wrong lyrics, pick another
version, paste the right words or shift the timing; the screen gets the fix the next time it asks
for that song.

On Docker Desktop (macOS/Windows) the container sits behind a VM and its announcement never reaches
your LAN, so give the panel this machine's address instead: the companion answers LRCLIB's own
`GET /api/get`.

### LRCLIB mirror

To fetch lyrics from your own LRCLIB mirror before lrclib.net, set `LRCLIB_URLS` (or use Settings → **Lyrics Sources**, which overrides it):

```yaml
LRCLIB_URLS: http://192.168.1.20:3300,https://lrclib.net   # ← your mirror first
```

The container must reach the mirror's address: **Test** in Lyrics Sources checks it from the container.

Setting up the mirror itself (download, Docker compose with a read-only proxy, updates,
troubleshooting): [your own LRCLIB mirror](lyrics-database.md#2-your-own-lrclib-mirror).

### Every option

All environment variables, with their defaults: [Environment variables](DEVELOPMENT.md#environment-variables).

### Updating to a new version

```bash
docker compose pull
docker compose up -d
```

### Useful commands

```bash
# View logs
docker compose logs -f roon-companion

# Stop
docker compose down

# Persistent data is in ./data/ — back it up to preserve settings and job history
```

---

## Self-Hosted Install (VPS / NAS / Server)

Run the companion as a headless Node.js service — ideal for always-on machines, NAS, Raspberry Pi, or a VPS.

> Requires **Node.js ≥ 22** and **git**. The UI is still accessible in any browser at `http://<host>:3888`.

### Recommended: PM2 (process manager)

Keeps the server running, auto-restarts on crash, starts on boot.

```bash
# 1. Clone the repo
git clone https://github.com/r45635/roon.app.textfromtrack.com.git
cd roon.app.textfromtrack.com

# 2. Install dependencies
npm ci
cd client && npm ci && npm run build && cd ..

# 3. Configure
cp .env.example .env
# Edit .env: MUSIC_ROOTS, PORT, … (every option: docs/DEVELOPMENT.md#environment-variables)

# 4. Start with PM2
npm install -g pm2
pm2 start src/server.js --name tft-companion
pm2 save
pm2 startup     # follow instructions to enable boot
```

### Alternative: without PM2

After steps 1–3 above:

```bash
npm start

# Or on another port
PORT=4000 npm start
```

### Updating (VPS)

```bash
ssh your-server
cd roon.app.textfromtrack.com

git pull
npm ci
cd client && npm ci && npm run build && cd ..

pm2 restart tft-companion
```

### HTTPS with a reverse proxy

#### Nginx

```nginx
server {
  listen 443 ssl;
  server_name tft.yourdomain.com;

  ssl_certificate     /etc/letsencrypt/live/.../fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/.../privkey.pem;

  location / {
    proxy_pass         http://127.0.0.1:3888;
    proxy_http_version 1.1;
    proxy_set_header   Upgrade $http_upgrade;
    proxy_set_header   Connection "upgrade";
    proxy_set_header   Host $host;
    proxy_set_header   X-Real-IP $remote_addr;
  }
}
```

#### Caddy

```
tft.yourdomain.com {
    reverse_proxy localhost:3888
}
```

Caddy auto-provisions TLS via Let's Encrypt — run `caddy run`.

Behind a proxy with your own domain, set `ALLOWED_HOSTS=tft.yourdomain.com`, or the companion answers `403` (see the [FAQ](#faq)).

> ⚠️ The companion is designed for a trusted local network. If you expose it beyond, set `ACCESS_TOKEN` (open `https://<host>/?access_token=<token>` once on each device; it is remembered) and keep a firewall or HTTP Basic Auth in front.

---

## Updates

### Desktop app

The app checks GitHub Releases on startup. When a new version is available, a notification appears in the tray menu: *"Update to vX.Y.Z available"*.

You can also update manually by downloading the latest installer from the [Releases page](https://github.com/r45635/roon.app.textfromtrack.com/releases/latest) and installing over the existing version. Your settings are preserved in the OS user-data folder.

---

## FAQ

**The app doesn't appear in the tray after launch**

On Windows, the tray icon may be hidden in the overflow area. Click the **^** arrow near the clock and look for the TextFromTrack icon. On macOS, check the menu bar — if it's off-screen, try resizing other menu-bar icons.

---

**Roon shows "Waiting for authorization" indefinitely**

Ensure Roon Core and the companion are on the same local network subnet. Go to Roon → *Settings → Extensions* and manually click **Enable** next to *TextFromTrack Roon Companion*.

---

**The extension never appears in Roon (macOS)**

If the server log shows *"Roon connection to discovered Core failed — retrying on next scan"*, macOS is blocking local network access: enable *TextFromTrack Companion* in *System Settings → Privacy & Security → Local Network*. The app reconnects within 10 seconds.

With Docker and `ROON_CORE_HOST`, *"Roon direct connect failed"* means the Core is not reachable at that IP/port — Roon 2.x listens on `9330` (`ROON_CORE_PORT`).

---

**"Host … is not allowed" (403)**

The app only answers to `localhost`, IP addresses and LAN names (`*.local`, `*.lan`, `nas`…), which protects it from malicious websites. If you reach it through your own domain (reverse proxy), set `ALLOWED_HOSTS=your.domain` (Docker: in `docker-compose.yml`).

---

**My music files aren't found after scanning**

Check that the folder in *Settings → Library Settings* is the **location as this machine sees it** (e.g. `/Volumes/Music` for a share Roon reads as `smb://NAS/Music`). Files are matched by their tags (title, artist, album) and duration, not by Roon's path, so the two paths may differ.

---

**Port 3888 is already in use**

Desktop app: start it with `PORT=xxxx` in its environment, e.g. on macOS `PORT=4000 "/Applications/TextFromTrack Companion.app/Contents/MacOS/TextFromTrack Companion"` (a `.env` file does not change the desktop app's port). Self-hosted: set `PORT=xxxx` in your `.env`. Docker: change `PORT` in `docker-compose.yml`.

---

**Where are settings and logs stored?**

Desktop app user-data:
- **macOS**: `~/Library/Application Support/roon-companion-textfromtrack/`
- **Windows**: `%APPDATA%\roon-companion-textfromtrack\`
- **Linux**: `~/.config/roon-companion-textfromtrack/`

The server log is `server.log` in that folder (tray menu → **Show Log File…**).

---

© 2025–2026 Vincent Cruvellier · Open source under the [MIT license](../LICENSE)  
[Documentation](README.md) · [GitHub](https://github.com/r45635/roon.app.textfromtrack.com) · [Releases](https://github.com/r45635/roon.app.textfromtrack.com/releases) · [Report Issue](https://github.com/r45635/roon.app.textfromtrack.com/issues)
