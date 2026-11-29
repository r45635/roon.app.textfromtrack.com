# Press kit

Everything you need to write about TextFromTrack Roon Companion. All pictures and clips may be
reused to talk about the project, with the music credit below.

*Français : les textes de lancement et les visuels FR sont dans [marketing/ads.fr.md](marketing/ads.fr.md).*

## In one line

> Synced lyrics for everything Roon plays — line by line, full screen, on your phone or your TV.

## In a paragraph

TextFromTrack Roon Companion is a free, open-source Roon extension that shows the lyrics of
whatever a zone plays, line by line and in time with the music — streaming from Qobuz or TIDAL,
radio or local files. Click a line and Roon jumps there; nudge the timing when a version runs
early; go full screen, or turn a phone, a tablet or a TV browser into a lyrics display that
follows its own zone. It needs no music folder and no account. With access to your library, it
can also write lyrics into your files and fill a whole library in one batch; AI lyrics for the
songs no one has transcribed are coming with TextFromTrack, still in development.

## The longer story

Roon gives you rich album pages, credits and reviews, but no synced lyrics for most tracks. The
companion fills that gap. It pairs with the Roon Core like any extension, follows the zones in
real time and fetches time-stamped lyrics from LRCLIB, a free community database, the moment a
track starts — then keeps them, so the next play is instant. It runs where you want it: as a
desktop app in the menu bar or system tray, or as a Docker container on a NAS, with a web
interface every device in the house can open. Only a track's title, artist, album and length
leave your network to find its lyrics; a screenshot mode hides every personal name on screen.

## Facts

| | |
|---|---|
| Platform | macOS (Apple Silicon and Intel), Windows, Linux, Docker (amd64 / arm64) |
| Requires | A Roon 2.x Core on the same network (none as a lyrics server for screens, `ROON_ENABLED=false`) |
| Install | [Latest release](https://github.com/r45635/roon.app.textfromtrack.com/releases/latest) · `ghcr.io/r45635/roon-companion` · Docker Hub `r45635/roon-companion` |
| Lyrics | [LRCLIB](https://lrclib.net) (free), your own mirror, or TFT-LYRICS-API with a TextFromTrack token (private beta); AI lyrics with [TextFromTrack](https://app.textfromtrack.com) coming soon |
| Languages | English, French |
| License | MIT, free and open source |
| Built with | Node.js, React, Electron |
| Author | Vincent Cruvellier |
| Links | [github.com/r45635/roon.app.textfromtrack.com](https://github.com/r45635/roon.app.textfromtrack.com) |

Not affiliated with Roon Labs. Roon is a trademark of Roon Labs.

## Media

**Visuals** (English · French)

| | |
|---|---|
| Social card, 1280×640 | [ad1.en.png](marketing/visuals/ad1.en.png) · [ad1.fr.png](marketing/visuals/ad1.fr.png) |
| Wide, 1200×675 (X, Mastodon, forums) | [ad2.en.png](marketing/visuals/ad2.en.png) · [ad2.fr.png](marketing/visuals/ad2.fr.png) |
| Square, 1080×1080 | [ad3.en.png](marketing/visuals/ad3.en.png) · [ad3.fr.png](marketing/visuals/ad3.fr.png) |
| Portrait, 1080×1350 | [ad4.en.png](marketing/visuals/ad4.en.png) · [ad4.fr.png](marketing/visuals/ad4.fr.png) |

**Clips** (MP4 and GIF — English UI · French UI)

| | |
|---|---|
| Promo cut, 15 s, 1280×720, with end card | [ad5.en.mp4](marketing/visuals/ad5.en.mp4) · [.gif](marketing/visuals/ad5.en.gif) — [ad5.fr.mp4](marketing/visuals/ad5.fr.mp4) · [.gif](marketing/visuals/ad5.fr.gif) |
| Lyrics line by line | [karaoke.mp4](media/clips/karaoke.mp4) · [.gif](media/clips/karaoke.gif) — [FR](media/clips/fr/karaoke.mp4) · [.gif](media/clips/fr/karaoke.gif) |
| Click a line, Roon jumps there | [seek.mp4](media/clips/seek.mp4) · [.gif](media/clips/seek.gif) — [FR](media/clips/fr/seek.mp4) · [.gif](media/clips/fr/seek.gif) |
| Timing nudge | [timing.mp4](media/clips/timing.mp4) · [.gif](media/clips/timing.gif) — [FR](media/clips/fr/timing.mp4) · [.gif](media/clips/fr/timing.gif) |
| Full screen | [fullscreen.mp4](media/clips/fullscreen.mp4) · [.gif](media/clips/fullscreen.gif) — [FR](media/clips/fr/fullscreen.mp4) · [.gif](media/clips/fr/fullscreen.gif) |
| Phone and tablet | [phone-tv.mp4](media/clips/phone-tv.mp4) · [.gif](media/clips/phone-tv.gif) — [FR](media/clips/fr/phone-tv.mp4) · [.gif](media/clips/fr/phone-tv.gif) |
| Zone menu | [zones.mp4](media/clips/zones.mp4) · [.gif](media/clips/zones.gif) — [FR](media/clips/fr/zones.mp4) · [.gif](media/clips/fr/zones.gif) |
| Lyrics saved into a file | [library-save.mp4](media/clips/library-save.mp4) · [.gif](media/clips/library-save.gif) — [FR](media/clips/fr/library-save.mp4) · [.gif](media/clips/fr/library-save.gif) |
| Filling a library from LRCLIB | [library-batch.mp4](media/clips/library-batch.mp4) · [.gif](media/clips/library-batch.gif) — [FR](media/clips/fr/library-batch.mp4) · [.gif](media/clips/fr/library-batch.gif) |

**Screenshots:** [English](media/en/) · [French](media/fr/) — player (light and dark), full
screen, zones, versions, settings, phone, tablet, QR page; library card, matched file, file tags,
LRC editor, library settings, job history.

Ready-made posts for the Roon forum, Reddit, X, Mastodon and Facebook:
[ads.en.md](marketing/ads.en.md) · [ads.fr.md](marketing/ads.fr.md).

**Music credit** (keep it with any picture or clip): "The Nest", "My Favorite Regret", "Wake Up"
by Josh Woodward, licensed CC BY 4.0 — [joshwoodward.com](https://www.joshwoodward.com/).
Every picture was taken in the app's screenshot mode: the names on screen are neutral.

## Related project: TFT Panel

[TFT Panel](https://r45635.github.io/tft-panel/) is open firmware that turns a 7" touch screen into
a remote for Roon that no one has to unlock: the cover and the synced lyrics of what is playing,
playback, volume, zones and the whole library under a finger, and a clock with the weather when the
music stops. It runs on three boards and talks only to machines on the user's own network. It can
take what is playing from this companion, or reach Roon itself and ask the companion for the lyrics
alone — Roon serves none, so a lyrics server is the one thing a panel still needs.
Name it "TFT Panel" (not "Roon Panel": it is independent of Roon Labs). Its own media kit — logos, pictures, video, texts — is at
[r45635.github.io/tft-panel/media-kit.html](https://r45635.github.io/tft-panel/media-kit.html);
its pictures come from a showcase mode with an invented song.

## Contact

Questions, interviews, corrections: open an [issue](https://github.com/r45635/roon.app.textfromtrack.com/issues).
