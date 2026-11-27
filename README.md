<p align="center">
  <img src="src-tauri/icons/128x128.png" width="112" height="112" alt="StepUnder icon" />
</p>

<h1 align="center">StepUnder</h1>

<p align="center">
  <strong>Your music, your server.</strong><br />
  A fast, private desktop player for Navidrome and Subsonic-compatible servers.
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
  <img src="docs/screenshots/home.png" alt="StepUnder home screen" width="100%" />
</p>

StepUnder connects to the music server you already run and turns it into a
polished desktop listening experience — no cloud account, no telemetry, and no
uploads. Everything stays between you and your server.

> [!NOTE]
> StepUnder is in active development (v0.3.x). Features and UI may still change.

## Contents

- [Highlights](#highlights)
- [Screenshots](#screenshots)
- [Features](#features)
- [Keyboard shortcuts](#keyboard-shortcuts)
- [Installation](#installation)
- [License](#license)

## Highlights

|                            |                                                                                      |
| -------------------------- | ------------------------------------------------------------------------------------ |
| 🎵 **Your own server**     | Navidrome and any Subsonic / OpenSubsonic server — switch between several at will.  |
| ⬇️ **Downloads**           | Save songs, albums, and playlists to your computer and play them offline.           |
| 📻 **Track radio**         | Start an endless radio of similar songs from any track.                              |
| 📝 **Full playlist editor** | Create, edit, reorder with drag & drop, set custom covers, public or private.      |
| 🎚️ **Two audio engines**   | Built-in web player or the bundled **MPV** engine for wider format support.         |
| 🎨 **Make it yours**       | Dark / light / system theme, 7 accent colors, UI in 7 languages.                    |
| 🔄 **Auto-updates**        | Signed in-app updates straight from GitHub Releases.                                 |
| 🔒 **Private by design**   | Passwords in the OS credential store. No backend, no analytics, no telemetry.        |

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
- **Albums** — browse, sort, and keep scrolling to load more. Album pages
  glow with a color taken from the cover, show the play count, and split
  multi-disc albums by disc.
- **Ratings & favorites** — rate songs and albums from 1 to 5 stars and star
  albums from the right-click menu, or rate an album right on its page.
- **Artists** — artist pages with artwork, albums, and most-played songs.
- **Genres** — browse every genre, filter as you type, and shuffle a whole genre.
- **Favorites** — all your starred songs, albums, and artists in one place.
- **Search** — find songs, albums, and artists as you type.
- **Profile** — your listening stats from the server: total plays, top albums,
  top artists, most-played songs, and recent history.
- **Share** — right-click a song to create a public link, with an optional
  expiration, description, and download permission
  (requires sharing turned on in Navidrome with `ND_ENABLESHARING=true`).

### ⬇️ Downloads

- **Download anything** — right-click a song, or download a whole album or
  playlist at once.
- **Play offline** — downloaded songs play from the file on your computer
  instead of streaming.
- **Downloads page** — everything saved on this computer, plus what is still
  downloading, with retry, cancel, and remove.
- **Download favorites** — optionally download a song as soon as you star it.
- **Your choice of file** — keep the original file, or have the server convert
  it to a smaller format and bitrate.
- **Folder & storage** — pick the download folder and its layout, see how much
  space downloads use and how much is free on the drive.

### 🎶 Playlists

- **Create & edit** — name, description, and public / private visibility.
- **Custom covers** — upload a JPEG, PNG, WebP, or GIF cover
  (requires Navidrome 0.61+).
- **Add from anywhere** — right-click any song and choose *Add to playlist*,
  with a quick filter to find the right one.
- **Drag to reorder** — rearrange songs and remove the ones you don't want.
- **Delete** playlists you no longer need.

### ▶️ Playback

- **Queue** — play now, play next, add to queue, remove, or clear.
- **Controls** — shuffle, repeat (off / all / one), seek, volume, and mute.
- **Track radio** — build a queue of similar tracks from any song.
- **Resume where you left off** — queue, current track, and position are
  restored per server.
- **Now Playing** — a full-screen view with large artwork and a cover viewer.
- **Lyrics** — lyrics from your server, auto-scrolling when synced lyrics exist.
  Optionally blur the lines around the one being sung, show phonetic readings
  for Japanese, Korean, and Chinese, or keep lyrics beside the queue.
- **Song info** — title, album, genre, format, bit rate, sample rate, bit depth,
  channels, file size, play count, path, and more.
- **Two playback engines** — built-in web player, or MPV for broader format
  support.
- **Audio output** — choose which speaker or headphones to use.
- **Streaming quality** — original file, or transcode to MP3 / AAC / Opus / FLAC
  with an optional bitrate cap.
- **DSD playback** — the web and Android players request server-side FLAC for
  DSF and DFF tracks. The request does not apply StepUnder's bitrate cap.
  The server must support FLAC transcoding and controls the output sample rate
  and bit depth. If the output sample rate is too high for your device, use a
  server profile that produces 24-bit FLAC at 88.2 kHz. On Android, download
  the FLAC version for offline playback.
- **Scrobbling** — report plays to your server, or turn it off.
- **Discord Rich Presence** — optionally show what you're listening to.

### 🖥️ Desktop experience

- **Custom title bar** with a clean, native-feeling window.
- **Single instance** — launching again focuses the window that's already open.
- **Clean volume mixer** — appears as one *StepUnder* entry in the Windows
  volume mixer.
- **Automatic updates** — check on startup or manually, with release notes and
  download progress.
- **Cover art cache** — covers are saved on disk so they load instantly, even
  after a restart. Set the maximum size and how often covers refresh, or clear
  the cache from **Settings → Cache**.
- **Light on memory** — pages load only when you open them, long lists and the
  queue render just the rows on screen, and on Windows the app gives memory
  back while it sits in the background.

### 🎨 Personalization

- **Languages** — English, Thai, Simplified Chinese, Spanish, Portuguese,
  German, and French, switchable at any time.
- **Themes** — dark, light, or follow the system.
- **Liquid Glass** — translucent glass panels with adjustable blur; on Windows
  the window itself can be see-through (Acrylic or Mica).
- **Player layout** — keep the player bar at the bottom or let it float above
  the content.
- **Accent colors** — purple, blue, teal, green, orange, red, or pink.
- **Fonts** — system font or Sarabun for beautiful Thai text.

### 🔒 Privacy & security

- Passwords are saved in your operating system's credential store, never in a
  plain settings file.
- Your music and account stay on your server. StepUnder has no backend, no
  analytics, and no telemetry.

## Keyboard shortcuts

| Key                  | Action                       |
| -------------------- | ---------------------------- |
| `Space`              | Play / pause                 |
| `←` / `→`            | Seek backward / forward      |
| `↑` / `↓`            | Volume up / down             |
| `Shift` + `←` / `→`  | Previous / next track        |
| `Esc`                | Close the full-screen view   |

## Installation

1. Download the latest installer from the
   [**Releases page**](https://github.com/Steper158X/StepUnder/releases/latest).
2. Run the setup and launch **StepUnder**.
3. Enter your server URL, username, and password — and start listening.

After that, StepUnder keeps itself up to date automatically.

### Android

Download `StepUnder_<version>_android.apk` from the
[**Releases page**](https://github.com/Steper158X/StepUnder/releases/latest)
and open it on your phone to install (allow installs from your browser or file
manager if Android asks). The Android app has a phone layout, keeps playing in
the background with controls in the notification, and lets you pick the audio
output (speaker, Bluetooth, wired, or USB). The app checks GitHub for new
versions on startup (or from **Settings → About**) and opens the newer APK for
you to install over the old one.

### Linux (Ubuntu, Pop!_OS)

Builds target Ubuntu 22.04 / Pop!_OS 22.04 and newer (x86_64).

- **.deb** (recommended): download `StepUnder_<version>_amd64.deb`, then

  ```bash
  sudo apt install ./StepUnder_*_amd64.deb
  ```

- **AppImage**: download `StepUnder_<version>_amd64.AppImage`, make it
  executable (`chmod +x StepUnder_*.AppImage`) and run it. The AppImage
  updates itself from **Settings → Updates**.

The MPV audio player works out of the box: the `.deb` installs libmpv as a
dependency and the AppImage carries its own copy. Saved passwords go to GNOME
Keyring. Mica/Acrylic window effects are Windows-only. With NVIDIA's proprietary driver StepUnder sets
`WEBKIT_DISABLE_DMABUF_RENDERER=1` for you. If the window still opens blank,
launch it with `WEBKIT_DISABLE_DMABUF_RENDERER=1` (or also
`WEBKIT_DISABLE_COMPOSITING_MODE=1`).

### Building from source on Linux

```bash
sudo apt install libwebkit2gtk-4.1-dev libgtk-3-dev libayatana-appindicator3-dev librsvg2-dev libssl-dev libdbus-1-dev pkg-config patchelf build-essential
```

Then `bun install` and `bun run tauri build` (or `bun run tauri dev`).

## License

Released under the [MIT License](LICENSE).
