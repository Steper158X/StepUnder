<p align="center">
  <img src="src-tauri/icons/128x128.png" width="112" height="112" alt="StepUnder-Symbol" />
</p>

<h1 align="center">StepUnder</h1>

<p align="center">
  <strong>Deine Musik, dein Server.</strong><br />
  Ein schneller, privater Player für Navidrome und Subsonic-kompatible Server –
  für Windows, Linux und Android.
</p>

<p align="center">
  <a href="https://github.com/Steper158X/StepUnder/releases/latest"><img alt="Neueste Version" src="https://img.shields.io/github/v/release/Steper158X/StepUnder?style=flat-square&color=8b5cf6" /></a>
  <img alt="Plattform" src="https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20Android-0078d4?style=flat-square" />
  <a href="LICENSE"><img alt="Lizenz: MIT" src="https://img.shields.io/badge/license-MIT-22c55e?style=flat-square" /></a>
</p>

<p align="center">
  <a href="README.md">English</a> · <a href="README.th.md">ภาษาไทย</a> · <a href="README.zh.md">简体中文</a> · <a href="README.es.md">Español</a> · <a href="README.pt.md">Português</a> · <strong>Deutsch</strong> · <a href="README.fr.md">Français</a>
</p>

<p align="center">
  <a href="https://github.com/Steper158X/StepUnder/releases/latest"><strong>⬇️ Neueste Version herunterladen</strong></a>
</p>

<p align="center">
  <img src="docs/screenshots/home-de.png" alt="StepUnder-Startseite" width="100%" />
</p>

StepUnder verbindet sich mit dem Musikserver, den du bereits betreibst, und macht daraus
ein durchdachtes Hörerlebnis auf Computer und Smartphone. Kein Cloud-Konto, keine
Telemetrie, keine Uploads – alles bleibt zwischen dir und deinem Server.

> [!IMPORTANT]
> **v0.3.5 ist die letzte Version von StepUnder.** Die Entwicklung wird in [Kanso](https://github.com/Steper158X/kanso) fortgesetzt, einem schlanken, in Rust geschriebenen Musikplayer mit nativer Oberfläche. Die Wiedergabe läuft direkt auf deinem Gerät, nicht im Browser. Höre deine Navidrome- oder Subsonic-kompatible Musikbibliothek unter Windows, Linux und Android.

## Inhalt

- [Warum StepUnder](#warum-stepunder)
- [Screenshots](#screenshots)
- [Funktionen](#funktionen)
- [Tastenkürzel](#tastenkürzel)
- [Installation](#installation)
- [Aus dem Quellcode bauen](#aus-dem-quellcode-bauen)
- [Lizenz](#lizenz)

## Warum StepUnder

|                                |                                                                                          |
| ------------------------------ | ---------------------------------------------------------------------------------------- |
| 🎵 **Dein eigener Server**     | Navidrome und jeder Subsonic- / OpenSubsonic-Server – mehrere speichern und jederzeit wechseln. |
| ⬇️ **Offline-Downloads**       | Songs, Alben und Playlists speichern und ohne Verbindung weiterhören.                    |
| 📻 **Song-Radio**              | Aus jedem Titel ein endloses Radio mit ähnlichen Songs starten.                          |
| 🌈 **Visualisierung**          | Ein Live-Spektrum in der Wiedergabeansicht – fünf Stile, sechs Vorlagen, frei einstellbar. |
| 🌙 **Sleep-Timer**             | Nach 15–60 Minuten oder zu einer bestimmten Uhrzeit pausieren.                           |
| 📝 **Vollständiger Playlist-Editor** | Erstellen, bearbeiten, per Ziehen sortieren, eigene Cover, öffentlich oder privat. |
| 🎚️ **Zwei Audio-Engines**      | Integrierter Web-Player oder die mitgelieferte **MPV**-Engine für mehr Formate (inkl. DSD). |
| 🎨 **Ganz nach deinem Geschmack** | Themes, Liquid Glass, 7 Akzentfarben, 4 Schriftarten, Oberfläche in 7 Sprachen.       |
| 🔒 **Privat von Grund auf**    | Passwörter im Anmeldedatenspeicher des Systems. Kein Backend, keine Analyse, keine Telemetrie. |

## Screenshots

<p align="center">
  <img src="docs/screenshots/now-playing-de.png" alt="Vollbild-Wiedergabe mit synchronisiertem Songtext" width="100%" />
  <br /><sub><b>Wiedergabe</b> – Vollbild-Cover mit synchronisiertem Songtext</sub>
</p>

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/album.png" alt="Albumseite" /><p align="center"><sub><b>Album</b></sub></p></td>
    <td width="50%"><img src="docs/screenshots/playlist.png" alt="Playlist-Seite" /><p align="center"><sub><b>Playlist</b> – per Ziehen sortieren</sub></p></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/artist.png" alt="Künstlerseite" /><p align="center"><sub><b>Künstler</b></sub></p></td>
    <td width="50%"><img src="docs/screenshots/genres.png" alt="Genre-Seite" /><p align="center"><sub><b>Genres</b></sub></p></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/screenshots/profile.png" alt="Profil mit Hörstatistiken" /><p align="center"><sub><b>Profil</b> – Hörstatistiken von deinem Server</sub></p></td>
  </tr>
</table>

<table>
  <tr>
    <td width="33%"><img src="docs/screenshots/mobile-home.png" alt="Startseite auf Android" /></td>
    <td width="33%"><img src="docs/screenshots/mobile-album.png" alt="Album auf Android" /></td>
    <td width="33%"><img src="docs/screenshots/mobile-now-playing.png" alt="Wiedergabe auf Android" /></td>
  </tr>
  <tr>
    <td colspan="3"><p align="center"><sub><b>Android</b> – dieselbe Bibliothek, gemacht für dein Smartphone</sub></p></td>
  </tr>
</table>

<sub>Die Screenshots verwenden Demodaten mit generierten Covern.</sub>

## Funktionen

### 📚 Bibliothek

- **Mehrere Server** – mehrere Server speichern und jederzeit zwischen ihnen wechseln.
- **Startseite** – neueste Alben, zuletzt gehört, Zufallsauswahl und deine Favoriten.
- **Für dich ausgewählt** – fünf Songs, die einem deiner Lieblingssongs ähneln, auf der
  Startseite; *Neue Vorschläge* holt eine neue Runde.
- **Alben** – durchsuchen und sortieren, als nummerierte Seiten (← 1 2 3 … 15 16 →)
  oder mit endlosem Scrollen; wählbar unter
  **Einstellungen → Darstellung → Alben durchsuchen**.
- **Albumseiten** – leuchten in einer Farbe aus dem Cover, zeigen die Wiedergabezahl und
  trennen Mehr-CD-Alben nach CD.
- **Künstler** – Bild, Alben und meistgespielte Songs.
- **Genres** – alle Genres durchsuchen, beim Tippen filtern und ein ganzes Genre zufällig
  abspielen.
- **Favoriten** – alle markierten Songs, Alben und Künstler an einem Ort.
- **Bewertungen** – Songs und Alben mit 1 bis 5 Sternen bewerten, über das Kontextmenü
  oder direkt auf der Albumseite.
- **Suche** – Ergebnisse schon beim Tippen, mit einer kurzen Vorschau von Songs, Alben
  und Künstlern im Tab *Alle* und einer vollständigen, seitenweisen Liste in jedem Tab.
- **Profil** – Gesamtwiedergaben, Top-Alben, Top-Künstler, meistgespielte Songs und
  aktueller Verlauf von deinem Server.
- **Teilen** – Rechtsklick auf einen Song erstellt einen öffentlichen Link, optional mit
  Ablaufdatum, Beschreibung und Download-Erlaubnis
  (erfordert `ND_ENABLESHARING=true` in Navidrome).

### ⬇️ Downloads & offline

- **Alles herunterladen** – einen einzelnen Song oder ein ganzes Album bzw. eine ganze
  Playlist auf einmal.
- **Offline hören** – heruntergeladene Songs werden von der Festplatte statt per Stream
  abgespielt und funktionieren auch, wenn Server oder Netzwerk nicht erreichbar sind.
  Sobald du wieder online bist, mit einem Klick neu verbinden.
- **Download-Seite** – deine gespeicherten Titel und laufende Downloads, mit erneut
  versuchen, abbrechen und entfernen.
- **Favoriten herunterladen** – optional einen Song herunterladen, sobald du ihn markierst.
- **Deine Wahl der Datei** – Original behalten oder vom Server in ein kleineres Format und
  eine niedrigere Bitrate umwandeln lassen.
- **Ordner & Speicher** – Ordner und Struktur wählen und sehen, wie viel Platz Downloads
  belegen und wie viel noch frei ist.

### 🎶 Playlists

- **Erstellen & bearbeiten** – Name, Beschreibung und Sichtbarkeit öffentlich / privat.
- **Eigene Cover** – ein JPEG-, PNG-, WebP- oder GIF-Cover hochladen
  (erfordert Navidrome 0.61+).
- **Von überall hinzufügen** – Rechtsklick auf einen Song → *Zur Playlist hinzufügen*,
  mit Schnellfilter zum Finden der richtigen Playlist.
- **Per Ziehen sortieren**, Songs entfernen oder nicht mehr benötigte Playlists löschen.

### ▶️ Wiedergabe

- **Warteschlange** – jetzt abspielen, als Nächstes abspielen, hinzufügen, entfernen
  oder leeren.
- **Steuerung** – Zufall, Wiederholen (aus / alle / einer), Spulen, Lautstärke und Stumm.
- **Song-Radio** – aus jedem Song eine Warteschlange mit ähnlichen Titeln erstellen.
- **Sleep-Timer** – Schnell-Timer mit 15, 30, 45 oder 60 Minuten oder eine genaue Uhrzeit
  (z. B. 23:30) zum Pausieren. Die Restzeit wird im Player angezeigt.
- **Dort weitermachen, wo du aufgehört hast** – Warteschlange, aktueller Titel und
  Position werden pro Server wiederhergestellt.
- **Wiedergabe** – Vollbildansicht mit großem Cover und Cover-Betrachter; auf dem
  Smartphone zum Schließen nach unten wischen.
- **Songtexte** – Songtexte von deinem Server, mit automatischem Scrollen bei
  synchronisierten Texten. Optional die Zeilen um die aktuelle Zeile weichzeichnen,
  Lautschrift für Japanisch, Koreanisch und Chinesisch anzeigen oder den Text neben
  der Warteschlange behalten.
- **Song-Infos** – Format, Bitrate, Abtastrate, Bittiefe, Kanäle, Dateigröße,
  Wiedergabezahl, Pfad und mehr.
- **Zwei Wiedergabe-Engines** – integrierter Web-Player oder MPV für mehr Formate.
- **Streaming-Qualität** – Originaldatei oder Transkodierung zu MP3 / AAC / Opus / FLAC
  mit optionaler Bitrate-Obergrenze.
- **Audioausgabe** – wählen, welcher Lautsprecher oder Kopfhörer verwendet wird.
- **Scrobbling** – Wiedergaben an deinen Server melden oder ausschalten.
- **Visualisierung** – ein Live-Spektrum neben dem Cover in der Wiedergabeansicht. Wähle
  Balken, Blöcke, Spiegel, Welle oder Radial; Theme-, Einzel-, Verlaufs- oder Regenbogenfarben;
  stelle Empfindlichkeit, Frequenzbereich, Balkenzahl, Leuchten und Spitzen ein oder starte
  mit einer von sechs Vorlagen.
- **Discord Rich Presence** – optional anzeigen, was du gerade hörst.

<details>
<summary><b>DSD-Wiedergabe (DSF / DFF)</b></summary>

Der Web- und der Android-Player fordern beim Abspielen von DSF- und DFF-Titeln FLAC vom
Server an. Diese Anfrage ignoriert die Bitrate-Obergrenze von StepUnder. Dein Server muss
FLAC-Transkodierung unterstützen und bestimmt Abtastrate und Bittiefe der Ausgabe. Ist die
Abtastrate für dein Gerät zu hoch, verwende ein Serverprofil, das 24-Bit-FLAC mit
88,2 kHz erzeugt. Lade auf Android die FLAC-Version für die Offline-Wiedergabe herunter.
Die MPV-Engine streamt DSD-Dateien unverändert, ohne den Server um eine Umwandlung zu
bitten.

</details>

### 🎨 Personalisierung

- **Sprachen** – Englisch, Thai, vereinfachtes Chinesisch, Spanisch, Portugiesisch,
  Deutsch und Französisch, jederzeit umschaltbar.
- **Themes** – dunkel, hell oder wie das System.
- **Liquid Glass** – durchscheinende Glas-Panels mit einstellbarer Unschärfe und
  Helligkeit; unter Windows kann das Fenster selbst durchsichtig sein (Acrylic oder Mica).
- **Akzentfarben** – Lila, Blau, Türkis, Grün, Orange, Rot oder Pink.
- **Schriftarten** – Systemstandard, **Inter**, **Prompt** oder **Sarabun**, alle mit guter
  Thai-Unterstützung.
- **Cover-Ecken** – abgerundete oder eckige Cover.
- **Titelgröße** – kleine, mittlere oder große Zeilen in Songlisten mit Cover.
- **Player-Leiste automatisch ausblenden** – solange die Warteschlange leer ist.
- **Einklappbare Seitenleiste** – auf Symbole verkleinern für mehr Platz.
- **Player-Layout** – Player-Leiste unten andocken oder über dem Inhalt schweben lassen.

### 🖥️ Desktop-Erlebnis

- **Eigene Titelleiste** mit einem aufgeräumten, nativ wirkenden Fenster.
- **Einzelinstanz** – ein erneuter Start fokussiert das bereits offene Fenster.
- **Aufgeräumter Lautstärkemixer** – ein einziger *StepUnder*-Eintrag im
  Windows-Lautstärkemixer.
- **Automatische Updates** – signierte In-App-Updates von GitHub Releases, mit
  Versionshinweisen und Download-Fortschritt.
- **Cover-Cache** – Cover werden auf der Festplatte gespeichert und laden sofort, auch
  nach einem Neustart. Maximale Größe und Aktualisierungsintervall festlegen oder den
  Cache unter **Einstellungen → Cache** leeren.
- **Sparsam mit Speicher** – Seiten laden erst beim Öffnen, lange Listen zeichnen nur die
  sichtbaren Zeilen, und unter Windows gibt die App im Hintergrund Speicher frei.

### 📱 Android

- Ein Smartphone-Layout für die Touch-Bedienung, mit derselben Bibliothek und denselben
  Einstellungen.
- Spielt im Hintergrund weiter, mit Steuerung in der Benachrichtigung.
- Audioausgabe wählen: Lautsprecher, Bluetooth, kabelgebunden oder USB.
- Prüft GitHub auf neue Versionen und öffnet die neuere APK zur Installation über die alte.

### 🔒 Datenschutz & Sicherheit

- Passwörter werden im Anmeldedatenspeicher des Betriebssystems gespeichert, nie in einer
  Einstellungsdatei im Klartext.
- Deine Musik und dein Konto bleiben auf deinem Server. StepUnder hat kein Backend, keine
  Analyse und keine Telemetrie.

## Tastenkürzel

| Taste               | Aktion                         |
| ------------------- | ------------------------------ |
| `Space`             | Abspielen / Pause              |
| `←` / `→`           | Zurück- / Vorspulen            |
| `↑` / `↓`           | Lauter / leiser                |
| `Shift` + `←` / `→` | Vorheriger / nächster Titel    |
| `Esc`               | Vollbildansicht schließen      |

## Installation

Lade die Datei für deine Plattform von der
[**Releases-Seite**](https://github.com/Steper158X/StepUnder/releases/latest)
herunter und gib Server-URL, Benutzername und Passwort ein – schon kann es losgehen.

| Plattform               | Datei                                              |
| ----------------------- | -------------------------------------------------- |
| Windows                 | `StepUnder_<version>_x64-setup.exe` (oder `.msi`)  |
| Linux (Debian/Ubuntu)   | `StepUnder_<version>_amd64.deb`                    |
| Linux (jede Distro)     | `StepUnder_<version>_amd64.AppImage`               |
| Android                 | `StepUnder_<version>_android.apk`                  |

Danach hält sich StepUnder selbst auf dem neuesten Stand.

### Windows

Installer ausführen und **StepUnder** starten. MPV ist bereits enthalten – sonst muss
nichts installiert werden.

### Linux

Gebaut für Ubuntu 22.04 / Pop!_OS 22.04 und neuer (x86_64).

- **.deb** (empfohlen):

  ```bash
  sudo apt install ./StepUnder_*_amd64.deb
  ```

- **AppImage**: ausführbar machen und starten. Aktualisiert sich selbst über
  **Einstellungen → Updates**.

  ```bash
  chmod +x StepUnder_*.AppImage && ./StepUnder_*.AppImage
  ```

MPV funktioniert sofort: Das `.deb` installiert libmpv als Abhängigkeit, das AppImage
bringt eine eigene Kopie mit. Gespeicherte Passwörter landen im GNOME Keyring.
Mica/Acrylic-Effekte gibt es nur unter Windows.

<details>
<summary><b>Leeres Fenster mit NVIDIA?</b></summary>

Mit dem proprietären NVIDIA-Treiber setzt StepUnder `WEBKIT_DISABLE_DMABUF_RENDERER=1`
automatisch. Bleibt das Fenster trotzdem leer, starte es mit
`WEBKIT_DISABLE_DMABUF_RENDERER=1` (und bei Bedarf zusätzlich
`WEBKIT_DISABLE_COMPOSITING_MODE=1`).

</details>

### Android

Lade die `.apk` auf dein Smartphone und öffne sie zur Installation (erlaube Installationen
aus deinem Browser oder Dateimanager, falls Android fragt). Updates werden beim Start
geprüft oder über **Einstellungen → Über**.

## Aus dem Quellcode bauen

Du brauchst [Bun](https://bun.sh/) und eine [Rust-Toolchain](https://rustup.rs/).

```bash
bun install
bun run tauri dev     # im Entwicklungsmodus starten
bun run tauri build   # Installer bauen
```

Weitere nützliche Skripte:

| Befehl               | Was es tut                                         |
| -------------------- | -------------------------------------------------- |
| `bun run typecheck`  | Typprüfung des Frontends                           |
| `bun run test`       | Tests für Wiedergabe, Downloads und Timer ausführen |
| `bun run mpv:fetch`  | libmpv für Windows nach resources herunterladen    |

Unter Linux zuerst die Systembibliotheken installieren:

```bash
sudo apt install libwebkit2gtk-4.1-dev libgtk-3-dev libayatana-appindicator3-dev librsvg2-dev libssl-dev libdbus-1-dev pkg-config patchelf build-essential
```

## Lizenz

Veröffentlicht unter der [MIT-Lizenz](LICENSE).
