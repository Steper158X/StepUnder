<p align="center">
  <img src="src-tauri/icons/128x128.png" width="112" height="112" alt="StepUnder icon" />
</p>

<h1 align="center">StepUnder</h1>

<p align="center">
  <strong>Your music, your server.</strong><br />
  A fast, private player for Navidrome and Subsonic-compatible servers —
  on Windows, Linux, and Android.
</p>

<p align="center">
  <a href="https://github.com/Steper158X/StepUnder/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/Steper158X/StepUnder?style=flat-square&color=8b5cf6" /></a>
  <img alt="Platform" src="https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20Android-0078d4?style=flat-square" />
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-22c55e?style=flat-square" /></a>
</p>

<p align="center">
  <strong>English</strong> · <a href="README.th.md">ภาษาไทย</a> · <a href="README.zh.md">简体中文</a> · <a href="README.es.md">Español</a> · <a href="README.pt.md">Português</a> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a>
</p>

<p align="center">
  <a href="https://github.com/Steper158X/StepUnder/releases/latest"><strong>⬇️ Download the latest release</strong></a>
</p>

<p align="center">
  <img src="docs/screenshots/home.png" alt="StepUnder home screen" width="100%" />
</p>

StepUnder connects to the music server you already run and turns it into a
polished listening experience on your desktop and phone. No cloud account, no
telemetry, no uploads — everything stays between you and your server.

> [!IMPORTANT]
> **v0.3.5 is the final release of StepUnder.** Development is moving to [Kanso](https://github.com/Steper158X/kanso), a lightweight music player built in Rust with a native shell. Audio plays directly on your device, not in a browser. Listen to your Navidrome or Subsonic-compatible library on Windows, Linux, and Android.

## Contents

- [Why StepUnder](#why-stepunder)
- [Screenshots](#screenshots)
- [Features](#features)
- [Keyboard shortcuts](#keyboard-shortcuts)
- [Installation](#installation)
- [Building from source](#building-from-source)
- [License](#license)

## Why StepUnder

|                             |                                                                                         |
| --------------------------- | --------------------------------------------------------------------------------------- |
| 🎵 **Your own server**      | Navidrome and any Subsonic / OpenSubsonic server — save several and switch at will.     |
| ⬇️ **Offline downloads**    | Save songs, albums, and playlists and keep playing them with no connection.             |
| 📻 **Track radio**          | Start an endless radio of similar songs from any track.                                 |
| 🌈 **Visualizer**           | A live spectrum in Now Playing — five styles, six presets, fully tunable.               |
| 🌙 **Sleep timer**          | Pause after 15–60 minutes, or at an exact time of day.                                  |
| 📝 **Full playlist editor** | Create, edit, drag to reorder, set custom covers, public or private.                    |
| 🎚️ **Two audio engines**    | Built-in web player or the bundled **MPV** engine for wider format support, DSD included. |
| 🎨 **Make it yours**        | Themes, Liquid Glass, 7 accent colors, 4 fonts, UI in 7 languages.                      |
| 🔒 **Private by design**    | Passwords in the OS credential store. No backend, no analytics, no telemetry.           |

## Screenshots

<p align="center">
  <img src="docs/screenshots/now-playing.png" alt="Full-screen Now Playing with synced lyrics" width="100%" />
  <br /><sub><b>Now Playing</b> — full-screen artwork with synced lyrics</sub>
</p>

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/album.png" alt="Album page" /><p align="center"><sub><b>Album</b></sub></p></td>
    <td width="50%"><img src="docs/screenshots/playlist.png" alt="Playlist page" /><p align="center"><sub><b>Playlist</b> — drag to reorder</sub></p></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/artist.png" alt="Artist page" /><p align="center"><sub><b>Artist</b></sub></p></td>
    <td width="50%"><img src="docs/screenshots/genres.png" alt="Genres page" /><p align="center"><sub><b>Genres</b></sub></p></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/screenshots/profile.png" alt="Profile with listening stats" /><p align="center"><sub><b>Profile</b> — listening stats from your server</sub></p></td>
  </tr>
</table>

<table>
  <tr>
    <td width="33%"><img src="docs/screenshots/mobile-home.png" alt="Home on Android" /></td>
    <td width="33%"><img src="docs/screenshots/mobile-album.png" alt="Album on Android" /></td>
    <td width="33%"><img src="docs/screenshots/mobile-now-playing.png" alt="Now Playing on Android" /></td>
  </tr>
  <tr>
    <td colspan="3"><p align="center"><sub><b>Android</b> — the same library, built for your phone</sub></p></td>
  </tr>
</table>

<sub>Screenshots use demo data with generated artwork.</sub>

## Features

### 📚 Library

- **Multiple servers** — save several servers and switch between them anytime.
- **Home** — newest albums, recently played, random picks, and your favorites.
- **Picked for you** — five songs similar to one you like, on the home page;
  tap *New picks* for another set.
- **Albums** — browse and sort, either as numbered pages
  (← 1 2 3 … 15 16 →) or with infinite scroll; choose in
  **Settings → Appearance → Album browsing**.
- **Album pages** — glow with a color taken from the cover, show the play
  count, and split multi-disc albums by disc.
- **Artists** — artwork, albums, and most-played songs.
- **Genres** — browse every genre, filter as you type, and shuffle a whole genre.
- **Favorites** — all your starred songs, albums, and artists in one place.
- **Ratings** — rate songs and albums from 1 to 5 stars from the right-click
  menu or right on the album page.
- **Search** — results as you type, with a short preview of songs, albums, and
  artists on the *All* tab and a full, paged list on each tab.
- **Profile** — total plays, top albums, top artists, most-played songs, and
  recent history from your server.
- **Share** — right-click a song to create a public link with an optional
  expiration, description, and download permission
  (requires `ND_ENABLESHARING=true` in Navidrome).

### ⬇️ Downloads & offline

- **Download anything** — a single song, or a whole album or playlist at once.
- **Play offline** — downloaded songs play from disk instead of streaming, and
  keep working when the server or network is unreachable. Reconnect with one
  click when you're back online.
- **Downloads page** — your saved tracks plus what is still downloading, with
  retry, cancel, and remove.
- **Download favorites** — optionally download a song as soon as you star it.
- **Your choice of file** — keep the original, or have the server convert it to
  a smaller format and bitrate.
- **Folder & storage** — pick the folder and its layout, and see how much space
  downloads use and how much is free.

### 🎶 Playlists

- **Create & edit** — name, description, and public / private visibility.
- **Custom covers** — upload a JPEG, PNG, WebP, or GIF cover
  (requires Navidrome 0.61+).
- **Add from anywhere** — right-click any song → *Add to playlist*, with a
  quick filter to find the right one.
- **Drag to reorder**, remove songs, or delete playlists you no longer need.

### ▶️ Playback

- **Queue** — play now, play next, add to queue, remove, or clear.
- **Controls** — shuffle, repeat (off / all / one), seek, volume, and mute.
- **Track radio** — build a queue of similar tracks from any song.
- **Sleep timer** — quick timers of 15, 30, 45, or 60 minutes, or pick an
  exact time (e.g. 11:30 PM) to pause playback. Time left shows in the player.
- **Resume where you left off** — queue, current track, and position are
  restored per server.
- **Now Playing** — a full-screen view with large artwork and a cover viewer;
  swipe down to close on a phone.
- **Lyrics** — lyrics from your server, auto-scrolling when synced. Optionally
  blur the lines around the current one, show phonetic readings for Japanese,
  Korean, and Chinese, or keep lyrics beside the queue.
- **Song info** — format, bit rate, sample rate, bit depth, channels, file
  size, play count, path, and more.
- **Two playback engines** — built-in web player, or MPV for broader format
  support.
- **Streaming quality** — original file, or transcode to MP3 / AAC / Opus /
  FLAC with an optional bitrate cap.
- **Audio output** — choose which speaker or headphones to use.
- **Scrobbling** — report plays to your server, or turn it off.
- **Visualizer** — a live spectrum beside the artwork in Now Playing. Choose
  bars, blocks, mirror, wave, or radial; theme, solid, gradient, or rainbow
  colors; tune sensitivity, frequency range, bar count, glow, and peak caps, or
  start from one of six presets.
- **Discord Rich Presence** — optionally show what you're listening to.

<details>
<summary><b>DSD playback (DSF / DFF)</b></summary>

The web and Android players ask the server for FLAC when playing DSF and DFF
tracks. This request ignores StepUnder's bitrate cap. Your server must support
FLAC transcoding, and it decides the output sample rate and bit depth. If the
sample rate is too high for your device, use a server profile that produces
24-bit FLAC at 88.2 kHz. On Android, download the FLAC version for offline
playback. The MPV engine streams DSD files as they are, without asking the
server to convert them.

</details>

### 🎨 Personalization

- **Languages** — English, Thai, Simplified Chinese, Spanish, Portuguese,
  German, and French, switchable at any time.
- **Themes** — dark, light, or follow the system.
- **Liquid Glass** — translucent glass panels with adjustable blur and
  brightness; on Windows the window itself can be see-through (Acrylic or Mica).
- **Accent colors** — purple, blue, teal, green, orange, red, or pink.
- **Fonts** — system default, **Inter**, **Prompt**, or **Sarabun**, all with
  good Thai support.
- **Cover corners** — rounded or square artwork.
- **Track size** — small, medium, or large rows in song lists with artwork.
- **Auto-hide player bar** — hide the player bar while the queue is empty.
- **Collapsible sidebar** — fold the sidebar to icons for more room.
- **Player layout** — dock the player bar at the bottom or let it float above
  the content.

### 🖥️ Desktop experience

- **Custom title bar** with a clean, native-feeling window.
- **Single instance** — launching again focuses the window that's already open.
- **Clean volume mixer** — one *StepUnder* entry in the Windows volume mixer.
- **Automatic updates** — signed in-app updates from GitHub Releases, with
  release notes and download progress.
- **Cover art cache** — covers are kept on disk and load instantly, even after
  a restart. Set the size limit and refresh interval, or clear it from
  **Settings → Cache**.
- **Light on memory** — pages load only when opened, long lists render only the
  rows on screen, and on Windows the app gives memory back while in the
  background.

### 📱 Android

- A phone layout built for touch, with the same library and settings.
- Keeps playing in the background with controls in the notification.
- Choose the audio output: speaker, Bluetooth, wired, or USB.
- Checks GitHub for new versions and opens the newer APK for you to install.

### 🔒 Privacy & security

- Passwords are stored in your operating system's credential store, never in a
  plain settings file.
- Your music and account stay on your server. StepUnder has no backend, no
  analytics, and no telemetry.

## Keyboard shortcuts

| Key                 | Action                     |
| ------------------- | -------------------------- |
| `Space`             | Play / pause               |
| `←` / `→`           | Seek backward / forward    |
| `↑` / `↓`           | Volume up / down           |
| `Shift` + `←` / `→` | Previous / next track      |
| `Esc`               | Close the full-screen view |

## Installation

Grab the file for your platform from the
[**Releases page**](https://github.com/Steper158X/StepUnder/releases/latest),
then enter your server URL, username, and password to start listening.

| Platform             | File                                  |
| -------------------- | ------------------------------------- |
| Windows              | `StepUnder_<version>_x64-setup.exe` (or `.msi`) |
| Linux (Debian/Ubuntu)| `StepUnder_<version>_amd64.deb`       |
| Linux (Fedora)       | `StepUnder-<version>-1.x86_64.rpm`    |
| Linux (any distro)   | `StepUnder_<version>_amd64.AppImage`  |
| Android              | `StepUnder_<version>_android.apk`     |

After that, StepUnder keeps itself up to date.

### Windows

Run the installer and launch **StepUnder**. MPV is bundled — nothing else to
install.

### Linux

Linux packages are available for x86_64. The `.deb` targets Ubuntu 22.04 /
Pop!_OS 22.04 and newer. The `.rpm` targets Fedora.

- **.deb** (recommended):

  ```bash
  sudo apt install ./StepUnder_*_amd64.deb
  ```

- **.rpm** (Fedora):

  ```bash
  sudo dnf install ./StepUnder-*.x86_64.rpm
  ```

- **AppImage**: make it executable and run it.

  ```bash
  chmod +x StepUnder_*.AppImage && ./StepUnder_*.AppImage
  ```

Check for new releases under **Settings → Updates**. The `.deb` and `.rpm`
install libmpv as a dependency. The AppImage bundles it. Saved passwords go
to GNOME Keyring.
Mica/Acrylic effects are Windows-only.

<details>
<summary><b>Blank window on NVIDIA?</b></summary>

With NVIDIA's proprietary driver StepUnder sets
`WEBKIT_DISABLE_DMABUF_RENDERER=1` for you. If the window still opens blank,
launch it with `WEBKIT_DISABLE_DMABUF_RENDERER=1` (and, if needed,
`WEBKIT_DISABLE_COMPOSITING_MODE=1`).

</details>

### Android

Download the `.apk` on your phone and open it to install (allow installs from
your browser or file manager if Android asks). Updates are checked on startup,
or from **Settings → About**.

## Building from source

You'll need [Bun](https://bun.sh/) and a [Rust toolchain](https://rustup.rs/).

```bash
bun install
bun run tauri dev     # run in development
bun run tauri build   # build an installer
```

Other useful scripts:

| Command              | What it does                                   |
| -------------------- | ---------------------------------------------- |
| `bun run typecheck`  | Type-check the frontend                        |
| `bun run test`       | Run the playback, download, and timer tests    |
| `bun run mpv:fetch`  | Download libmpv for Windows into resources     |

On Linux, install the system libraries first:

```bash
sudo apt install libwebkit2gtk-4.1-dev libgtk-3-dev libayatana-appindicator3-dev librsvg2-dev libssl-dev libdbus-1-dev pkg-config patchelf build-essential
```

## License

Released under the [MIT License](LICENSE).
