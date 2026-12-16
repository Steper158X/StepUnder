<p align="center">
  <img src="src-tauri/icons/128x128.png" width="112" height="112" alt="Icône de StepUnder" />
</p>

<h1 align="center">StepUnder</h1>

<p align="center">
  <strong>Votre musique, votre serveur.</strong><br />
  Un lecteur rapide et privé pour Navidrome et les serveurs compatibles Subsonic,
  sur Windows, Linux et Android.
</p>

<p align="center">
  <a href="https://github.com/Steper158X/StepUnder/releases/latest"><img alt="Dernière version" src="https://img.shields.io/github/v/release/Steper158X/StepUnder?style=flat-square&color=8b5cf6" /></a>
  <img alt="Plateforme" src="https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20Android-0078d4?style=flat-square" />
  <a href="LICENSE"><img alt="Licence : MIT" src="https://img.shields.io/badge/license-MIT-22c55e?style=flat-square" /></a>
</p>

<p align="center">
  <a href="README.md">English</a> · <a href="README.th.md">ภาษาไทย</a> · <a href="README.zh.md">简体中文</a> · <a href="README.es.md">Español</a> · <a href="README.pt.md">Português</a> · <a href="README.de.md">Deutsch</a> · <strong>Français</strong>
</p>

<p align="center">
  <a href="https://github.com/Steper158X/StepUnder/releases/latest"><strong>⬇️ Télécharger la dernière version</strong></a>
</p>

<p align="center">
  <img src="docs/screenshots/home-fr.png" alt="Écran d'accueil de StepUnder" width="100%" />
</p>

StepUnder se connecte au serveur musical que vous utilisez déjà et en fait une expérience
d'écoute soignée sur ordinateur comme sur téléphone. Pas de compte cloud, pas de
télémétrie, aucun envoi de données : tout reste entre vous et votre serveur.

> [!IMPORTANT]
> **La v0.3.5 est la dernière version de StepUnder.** Le développement se poursuit dans [Kanso](https://github.com/Steper158X/kanso), un lecteur de musique léger écrit en Rust avec une interface native. L’audio est lu directement sur ton appareil, sans passer par un navigateur. Écoute ta bibliothèque Navidrome ou compatible avec Subsonic sur Windows, Linux et Android.

## Sommaire

- [Pourquoi StepUnder](#pourquoi-stepunder)
- [Captures](#captures)
- [Fonctionnalités](#fonctionnalités)
- [Raccourcis clavier](#raccourcis-clavier)
- [Installation](#installation)
- [Compiler depuis les sources](#compiler-depuis-les-sources)
- [Licence](#licence)

## Pourquoi StepUnder

|                                    |                                                                                          |
| ---------------------------------- | ---------------------------------------------------------------------------------------- |
| 🎵 **Votre propre serveur**        | Navidrome et tout serveur Subsonic / OpenSubsonic ; enregistrez-en plusieurs et passez de l'un à l'autre. |
| ⬇️ **Téléchargements hors ligne**  | Enregistrez titres, albums et playlists et continuez à les écouter sans connexion.       |
| 📻 **Radio du titre**              | Lancez une radio sans fin de titres similaires à partir de n'importe quel morceau.       |
| 🌈 **Visualiseur**                 | Un spectre en direct dans la lecture en cours : cinq styles, six préréglages, tout réglable. |
| 🌙 **Minuterie de mise en veille** | Mettez en pause après 15 à 60 minutes ou à une heure précise.                            |
| 📝 **Éditeur de playlists complet** | Créez, modifiez, réordonnez par glisser-déposer, pochettes personnalisées, publiques ou privées. |
| 🎚️ **Deux moteurs audio**          | Lecteur web intégré ou moteur **MPV** fourni, pour plus de formats (DSD compris).         |
| 🎨 **À votre image**               | Thèmes, Liquid Glass, 7 couleurs d'accent, 4 polices, interface en 7 langues.            |
| 🔒 **Privé par conception**        | Mots de passe dans le coffre d'identifiants du système. Pas de backend, ni d'analytique, ni de télémétrie. |

## Captures

<p align="center">
  <img src="docs/screenshots/now-playing-fr.png" alt="Lecture en cours plein écran avec paroles synchronisées" width="100%" />
  <br /><sub><b>Lecture en cours</b> — pochette plein écran avec paroles synchronisées</sub>
</p>

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/album.png" alt="Page d'album" /><p align="center"><sub><b>Album</b></sub></p></td>
    <td width="50%"><img src="docs/screenshots/playlist.png" alt="Page de playlist" /><p align="center"><sub><b>Playlist</b> — glisser pour réordonner</sub></p></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/artist.png" alt="Page d'artiste" /><p align="center"><sub><b>Artiste</b></sub></p></td>
    <td width="50%"><img src="docs/screenshots/genres.png" alt="Page des genres" /><p align="center"><sub><b>Genres</b></sub></p></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/screenshots/profile.png" alt="Profil avec statistiques d'écoute" /><p align="center"><sub><b>Profil</b> — statistiques d'écoute de votre serveur</sub></p></td>
  </tr>
</table>

<table>
  <tr>
    <td width="33%"><img src="docs/screenshots/mobile-home.png" alt="Accueil sur Android" /></td>
    <td width="33%"><img src="docs/screenshots/mobile-album.png" alt="Album sur Android" /></td>
    <td width="33%"><img src="docs/screenshots/mobile-now-playing.png" alt="Lecture en cours sur Android" /></td>
  </tr>
  <tr>
    <td colspan="3"><p align="center"><sub><b>Android</b> — la même bibliothèque, pensée pour votre téléphone</sub></p></td>
  </tr>
</table>

<sub>Les captures utilisent des données de démonstration avec des pochettes générées.</sub>

## Fonctionnalités

### 📚 Bibliothèque

- **Plusieurs serveurs** — enregistrez plusieurs serveurs et passez de l'un à l'autre à tout moment.
- **Accueil** — albums les plus récents, écoutés récemment, sélection aléatoire et vos favoris.
- **Choisis pour vous** — cinq titres proches d'un titre que vous aimez, sur l'accueil ;
  touchez *Nouvelles suggestions* pour en avoir d'autres.
- **Albums** — parcourez et triez, en pages numérotées (← 1 2 3 … 15 16 →) ou en
  défilement infini ; à choisir dans
  **Paramètres → Apparence → Navigation des albums**.
- **Pages d'album** — illuminées d'une couleur tirée de la pochette, avec le nombre
  d'écoutes et les albums multi-disques séparés par disque.
- **Artistes** — image, albums et titres les plus écoutés.
- **Genres** — parcourez tous les genres, filtrez en tapant et lancez un genre entier
  en aléatoire.
- **Favoris** — tous vos titres, albums et artistes étoilés au même endroit.
- **Notes** — notez titres et albums de 1 à 5 étoiles depuis le menu contextuel ou
  directement sur la page de l'album.
- **Recherche** — résultats pendant la saisie, avec un court aperçu des titres, albums
  et artistes dans l'onglet *Tout* et une liste complète paginée dans chaque onglet.
- **Profil** — écoutes totales, albums et artistes préférés, titres les plus écoutés et
  historique récent de votre serveur.
- **Partage** — clic droit sur un titre pour créer un lien public, avec expiration,
  description et autorisation de téléchargement facultatives
  (nécessite `ND_ENABLESHARING=true` dans Navidrome).

### ⬇️ Téléchargements et hors ligne

- **Téléchargez tout** — un seul titre, ou un album ou une playlist entière d'un coup.
- **Écoute hors ligne** — les titres téléchargés sont lus depuis le disque au lieu d'être
  diffusés, et restent lisibles quand le serveur ou le réseau est injoignable.
  Reconnectez-vous d'un clic une fois de retour en ligne.
- **Page Téléchargements** — vos titres enregistrés et ceux en cours de téléchargement,
  avec réessayer, annuler et supprimer.
- **Télécharger les favoris** — option pour télécharger un titre dès que vous l'étoilez.
- **Le fichier de votre choix** — gardez l'original, ou laissez le serveur le convertir
  dans un format et un débit plus légers.
- **Dossier et stockage** — choisissez le dossier et son organisation, et voyez l'espace
  utilisé par les téléchargements et l'espace encore libre.

### 🎶 Playlists

- **Créer et modifier** — nom, description et visibilité publique / privée.
- **Pochettes personnalisées** — importez une pochette JPEG, PNG, WebP ou GIF
  (nécessite Navidrome 0.61+).
- **Ajoutez depuis n'importe où** — clic droit sur un titre → *Ajouter à la playlist*,
  avec un filtre rapide pour trouver la bonne.
- **Glissez pour réordonner**, retirez des titres ou supprimez les playlists inutiles.

### ▶️ Lecture

- **File d'attente** — lire maintenant, lire ensuite, ajouter à la file, retirer ou vider.
- **Commandes** — aléatoire, répétition (désactivée / toutes / une), avance, volume et
  sourdine.
- **Radio du titre** — créez une file de titres similaires à partir de n'importe quel morceau.
- **Minuterie de mise en veille** — minuteries rapides de 15, 30, 45 ou 60 minutes, ou une
  heure précise (par ex. 23 h 30) pour mettre en pause. Le temps restant s'affiche dans le
  lecteur.
- **Reprenez là où vous en étiez** — file d'attente, titre en cours et position sont
  restaurés pour chaque serveur.
- **Lecture en cours** — vue plein écran avec grande pochette et visionneuse ; sur
  téléphone, glissez vers le bas pour fermer.
- **Paroles** — paroles de votre serveur, défilement automatique quand elles sont
  synchronisées. Floutez éventuellement les lignes autour de la ligne chantée, affichez la
  lecture phonétique pour le japonais, le coréen et le chinois, ou gardez les paroles à
  côté de la file.
- **Infos du titre** — format, débit, fréquence d'échantillonnage, profondeur de bits,
  canaux, taille, nombre d'écoutes, chemin et plus.
- **Deux moteurs de lecture** — lecteur web intégré ou MPV pour plus de formats.
- **Qualité de streaming** — fichier original, ou transcodage en MP3 / AAC / Opus / FLAC
  avec plafond de débit facultatif.
- **Sortie audio** — choisissez l'enceinte ou le casque à utiliser.
- **Scrobbling** — envoyez vos écoutes au serveur, ou désactivez-le.
- **Visualiseur** — un spectre en direct à côté de la pochette dans la lecture en cours.
  Choisissez barres, blocs, miroir, onde ou radial ; couleurs du thème, unie, dégradé ou
  arc-en-ciel ; réglez sensibilité, plage de fréquences, nombre de barres, lueur et crêtes,
  ou partez de l'un des six préréglages.
- **Discord Rich Presence** — affichez si vous le souhaitez ce que vous écoutez.

<details>
<summary><b>Lecture DSD (DSF / DFF)</b></summary>

Les lecteurs web et Android demandent du FLAC au serveur pour lire les titres DSF et DFF.
Cette demande n'applique pas le plafond de débit de StepUnder. Votre serveur doit prendre
en charge le transcodage FLAC, et c'est lui qui fixe la fréquence d'échantillonnage et la
profondeur de bits. Si la fréquence est trop élevée pour votre appareil, utilisez un
profil serveur qui produit du FLAC 24 bits à 88,2 kHz. Sur Android, téléchargez la version
FLAC pour l'écoute hors ligne. Le moteur MPV diffuse les fichiers DSD tels quels, sans
demander de conversion au serveur.

</details>

### 🎨 Personnalisation

- **Langues** — anglais, thaï, chinois simplifié, espagnol, portugais, allemand et
  français, modifiables à tout moment.
- **Thèmes** — sombre, clair ou selon le système.
- **Liquid Glass** — panneaux de verre translucides avec flou et luminosité réglables ;
  sous Windows, la fenêtre elle-même peut être transparente (Acrylic ou Mica).
- **Couleurs d'accent** — violet, bleu, sarcelle, vert, orange, rouge ou rose.
- **Polices** — police système, **Inter**, **Prompt** ou **Sarabun**, toutes avec une
  bonne prise en charge du thaï.
- **Coins des pochettes** — pochettes arrondies ou carrées.
- **Taille des titres** — lignes petites, moyennes ou grandes dans les listes avec pochette.
- **Masquer la barre du lecteur** — masquée tant que la file d'attente est vide.
- **Barre latérale repliable** — réduisez-la à des icônes pour gagner de la place.
- **Disposition du lecteur** — barre ancrée en bas ou flottante au-dessus du contenu.

### 🖥️ Expérience de bureau

- **Barre de titre personnalisée** pour une fenêtre épurée à l'allure native.
- **Instance unique** — relancer l'app ramène la fenêtre déjà ouverte au premier plan.
- **Mélangeur de volume propre** — une seule entrée *StepUnder* dans le mélangeur de
  volume de Windows.
- **Mises à jour automatiques** — mises à jour signées depuis GitHub Releases, avec notes
  de version et progression du téléchargement.
- **Cache des pochettes** — les pochettes sont conservées sur le disque et s'affichent
  instantanément, même après un redémarrage. Réglez la taille maximale et la fréquence de
  rafraîchissement, ou videz le cache dans **Paramètres → Cache**.
- **Léger en mémoire** — les pages ne se chargent qu'à l'ouverture, les longues listes
  n'affichent que les lignes visibles et, sous Windows, l'app libère de la mémoire en
  arrière-plan.

### 📱 Android

- Une interface mobile pensée pour le tactile, avec la même bibliothèque et les mêmes
  réglages.
- Continue de jouer en arrière-plan, avec les commandes dans la notification.
- Choisissez la sortie audio : haut-parleur, Bluetooth, filaire ou USB.
- Vérifie les nouvelles versions sur GitHub et ouvre le nouvel APK pour l'installer
  par-dessus l'ancien.

### 🔒 Confidentialité et sécurité

- Les mots de passe sont stockés dans le coffre d'identifiants du système, jamais dans un
  fichier de réglages en clair.
- Votre musique et votre compte restent sur votre serveur. StepUnder n'a ni backend, ni
  analytique, ni télémétrie.

## Raccourcis clavier

| Touche              | Action                         |
| ------------------- | ------------------------------ |
| `Space`             | Lecture / pause                |
| `←` / `→`           | Reculer / avancer              |
| `↑` / `↓`           | Monter / baisser le volume     |
| `Shift` + `←` / `→` | Titre précédent / suivant      |
| `Esc`               | Fermer la vue plein écran      |

## Installation

Téléchargez le fichier pour votre plateforme depuis la
[**page Releases**](https://github.com/Steper158X/StepUnder/releases/latest),
puis saisissez l'URL de votre serveur, votre nom d'utilisateur et votre mot de passe pour
commencer à écouter.

| Plateforme                  | Fichier                                           |
| --------------------------- | ------------------------------------------------- |
| Windows                     | `StepUnder_<version>_x64-setup.exe` (ou `.msi`)   |
| Linux (Debian/Ubuntu)       | `StepUnder_<version>_amd64.deb`                   |
| Linux (toute distribution)  | `StepUnder_<version>_amd64.AppImage`              |
| Android                     | `StepUnder_<version>_android.apk`                 |

Ensuite, StepUnder se met à jour tout seul.

### Windows

Lancez l'installateur puis ouvrez **StepUnder**. MPV est inclus : rien d'autre à installer.

### Linux

Compilé pour Ubuntu 22.04 / Pop!_OS 22.04 et versions ultérieures (x86_64).

- **.deb** (recommandé) :

  ```bash
  sudo apt install ./StepUnder_*_amd64.deb
  ```

- **AppImage** : rendez-le exécutable et lancez-le. Il se met à jour tout seul via
  **Paramètres → Mises à jour**.

  ```bash
  chmod +x StepUnder_*.AppImage && ./StepUnder_*.AppImage
  ```

MPV fonctionne immédiatement : le `.deb` installe libmpv comme dépendance et l'AppImage
embarque sa propre copie. Les mots de passe enregistrés vont dans GNOME Keyring. Les
effets Mica/Acrylic sont réservés à Windows.

<details>
<summary><b>Fenêtre vide avec NVIDIA ?</b></summary>

Avec le pilote propriétaire NVIDIA, StepUnder définit
`WEBKIT_DISABLE_DMABUF_RENDERER=1` pour vous. Si la fenêtre reste vide, lancez-la avec
`WEBKIT_DISABLE_DMABUF_RENDERER=1` (et, si besoin, `WEBKIT_DISABLE_COMPOSITING_MODE=1`).

</details>

### Android

Téléchargez le `.apk` sur votre téléphone et ouvrez-le pour l'installer (autorisez les
installations depuis votre navigateur ou gestionnaire de fichiers si Android le demande).
Les mises à jour sont vérifiées au démarrage ou depuis **Paramètres → À propos**.

## Compiler depuis les sources

Il vous faut [Bun](https://bun.sh/) et une [toolchain Rust](https://rustup.rs/).

```bash
bun install
bun run tauri dev     # lancer en mode développement
bun run tauri build   # générer un installateur
```

Autres scripts utiles :

| Commande             | Rôle                                                   |
| -------------------- | ------------------------------------------------------ |
| `bun run typecheck`  | Vérifie les types du frontend                          |
| `bun run test`       | Lance les tests de lecture, téléchargement et minuterie |
| `bun run mpv:fetch`  | Télécharge libmpv pour Windows dans resources          |

Sous Linux, installez d'abord les bibliothèques système :

```bash
sudo apt install libwebkit2gtk-4.1-dev libgtk-3-dev libayatana-appindicator3-dev librsvg2-dev libssl-dev libdbus-1-dev pkg-config patchelf build-essential
```

## Licence

Publié sous [licence MIT](LICENSE).
