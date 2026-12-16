<p align="center">
  <img src="src-tauri/icons/128x128.png" width="112" height="112" alt="Icono de StepUnder" />
</p>

<h1 align="center">StepUnder</h1>

<p align="center">
  <strong>Tu música, tu servidor.</strong><br />
  Un reproductor rápido y privado para Navidrome y servidores compatibles con Subsonic,
  en Windows, Linux y Android.
</p>

<p align="center">
  <a href="https://github.com/Steper158X/StepUnder/releases/latest"><img alt="Última versión" src="https://img.shields.io/github/v/release/Steper158X/StepUnder?style=flat-square&color=8b5cf6" /></a>
  <img alt="Plataforma" src="https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20Android-0078d4?style=flat-square" />
  <a href="LICENSE"><img alt="Licencia: MIT" src="https://img.shields.io/badge/license-MIT-22c55e?style=flat-square" /></a>
</p>

<p align="center">
  <a href="README.md">English</a> · <a href="README.th.md">ภาษาไทย</a> · <a href="README.zh.md">简体中文</a> · <strong>Español</strong> · <a href="README.pt.md">Português</a> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a>
</p>

<p align="center">
  <a href="https://github.com/Steper158X/StepUnder/releases/latest"><strong>⬇️ Descargar la última versión</strong></a>
</p>

<p align="center">
  <img src="docs/screenshots/home-es.png" alt="Pantalla de inicio de StepUnder" width="100%" />
</p>

StepUnder se conecta al servidor de música que ya tienes y lo convierte en una
experiencia de escucha cuidada en tu ordenador y tu móvil. Sin cuenta en la nube,
sin telemetría y sin subir nada: todo queda entre tú y tu servidor.

> [!IMPORTANT]
> **La v0.3.5 es la última versión de StepUnder.** El desarrollo continuará en [Kanso](https://github.com/Steper158X/kanso), un reproductor de música ligero escrito en Rust con una interfaz nativa. El audio se reproduce directamente en tu dispositivo, no en un navegador. Escucha tu biblioteca de Navidrome o compatible con Subsonic en Windows, Linux y Android.

## Contenido

- [Por qué StepUnder](#por-qué-stepunder)
- [Capturas](#capturas)
- [Funciones](#funciones)
- [Atajos de teclado](#atajos-de-teclado)
- [Instalación](#instalación)
- [Compilar desde el código](#compilar-desde-el-código)
- [Licencia](#licencia)

## Por qué StepUnder

|                                  |                                                                                           |
| -------------------------------- | ----------------------------------------------------------------------------------------- |
| 🎵 **Tu propio servidor**        | Navidrome y cualquier servidor Subsonic / OpenSubsonic; guarda varios y cambia cuando quieras. |
| ⬇️ **Descargas sin conexión**    | Guarda canciones, álbumes y listas, y sigue escuchándolos sin conexión.                    |
| 📻 **Radio de canción**          | Empieza una radio infinita de canciones parecidas desde cualquier pista.                  |
| 🌈 **Visualizador**              | Un espectro en vivo en Reproduciendo: cinco estilos, seis preajustes, todo ajustable.     |
| 🌙 **Temporizador de apagado**   | Pausa tras 15–60 minutos o a una hora exacta.                                             |
| 📝 **Editor de listas completo** | Crea, edita, reordena arrastrando, pon portadas propias, públicas o privadas.             |
| 🎚️ **Dos motores de audio**      | Reproductor web integrado o el motor **MPV** incluido, con más formatos (DSD incluido).   |
| 🎨 **A tu gusto**                | Temas, Liquid Glass, 7 colores de acento, 4 fuentes, interfaz en 7 idiomas.               |
| 🔒 **Privado por diseño**        | Contraseñas en el almacén de credenciales del sistema. Sin backend, analíticas ni telemetría. |

## Capturas

<p align="center">
  <img src="docs/screenshots/now-playing-es.png" alt="Reproduciendo a pantalla completa con letra sincronizada" width="100%" />
  <br /><sub><b>Reproduciendo</b> — portada a pantalla completa con letra sincronizada</sub>
</p>

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/album.png" alt="Página de álbum" /><p align="center"><sub><b>Álbum</b></sub></p></td>
    <td width="50%"><img src="docs/screenshots/playlist.png" alt="Página de lista" /><p align="center"><sub><b>Lista</b> — arrastra para reordenar</sub></p></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/artist.png" alt="Página de artista" /><p align="center"><sub><b>Artista</b></sub></p></td>
    <td width="50%"><img src="docs/screenshots/genres.png" alt="Página de géneros" /><p align="center"><sub><b>Géneros</b></sub></p></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/screenshots/profile.png" alt="Perfil con estadísticas de escucha" /><p align="center"><sub><b>Perfil</b> — estadísticas de escucha de tu servidor</sub></p></td>
  </tr>
</table>

<table>
  <tr>
    <td width="33%"><img src="docs/screenshots/mobile-home.png" alt="Inicio en Android" /></td>
    <td width="33%"><img src="docs/screenshots/mobile-album.png" alt="Álbum en Android" /></td>
    <td width="33%"><img src="docs/screenshots/mobile-now-playing.png" alt="Reproduciendo en Android" /></td>
  </tr>
  <tr>
    <td colspan="3"><p align="center"><sub><b>Android</b> — la misma biblioteca, pensada para tu móvil</sub></p></td>
  </tr>
</table>

<sub>Las capturas usan datos de demostración con portadas generadas.</sub>

## Funciones

### 📚 Biblioteca

- **Varios servidores** — guarda varios servidores y cambia entre ellos cuando quieras.
- **Inicio** — álbumes más recientes, escuchados recientemente, selección aleatoria y tus favoritos.
- **Elegidas para ti** — cinco canciones parecidas a una que te gusta, en el inicio;
  pulsa *Nuevas sugerencias* para otra tanda.
- **Álbumes** — explora y ordena, en páginas numeradas (← 1 2 3 … 15 16 →) o con
  scroll infinito; elígelo en **Ajustes → Apariencia → Navegación de álbumes**.
- **Páginas de álbum** — brillan con un color tomado de la portada, muestran el número de
  reproducciones y separan por disco los álbumes de varios discos.
- **Artistas** — imagen, álbumes y canciones más escuchadas.
- **Géneros** — explora todos los géneros, filtra mientras escribes y reproduce un género
  entero en aleatorio.
- **Favoritos** — todas tus canciones, álbumes y artistas marcados en un solo lugar.
- **Valoraciones** — puntúa canciones y álbumes de 1 a 5 estrellas desde el menú
  contextual o en la propia página del álbum.
- **Búsqueda** — resultados mientras escribes, con una vista previa breve de canciones,
  álbumes y artistas en la pestaña *Todo* y una lista completa paginada en cada pestaña.
- **Perfil** — reproducciones totales, álbumes y artistas más escuchados, canciones más
  reproducidas e historial reciente de tu servidor.
- **Compartir** — haz clic derecho en una canción para crear un enlace público, con
  caducidad, descripción y permiso de descarga opcionales
  (requiere `ND_ENABLESHARING=true` en Navidrome).

### ⬇️ Descargas y modo sin conexión

- **Descarga lo que quieras** — una sola canción, o un álbum o lista entera de una vez.
- **Escucha sin conexión** — las canciones descargadas se reproducen desde el disco en
  lugar de por streaming, y siguen funcionando si el servidor o la red no están disponibles.
  Vuelve a conectar con un clic cuando recuperes la conexión.
- **Página de descargas** — tus pistas guardadas y lo que aún se está descargando, con
  reintentar, cancelar y eliminar.
- **Descargar favoritos** — opcionalmente, descarga una canción en cuanto la marcas.
- **Tú eliges el archivo** — conserva el original o haz que el servidor lo convierta a un
  formato y bitrate más ligeros.
- **Carpeta y espacio** — elige la carpeta y su estructura, y mira cuánto ocupan las
  descargas y cuánto espacio queda libre.

### 🎶 Listas de reproducción

- **Crear y editar** — nombre, descripción y visibilidad pública / privada.
- **Portadas propias** — sube una portada JPEG, PNG, WebP o GIF (requiere Navidrome 0.61+).
- **Añade desde cualquier sitio** — clic derecho en cualquier canción → *Añadir a lista*,
  con un filtro rápido para encontrar la correcta.
- **Arrastra para reordenar**, quita canciones o elimina listas que ya no necesitas.

### ▶️ Reproducción

- **Cola** — reproducir ahora, a continuación, añadir a la cola, quitar o vaciar.
- **Controles** — aleatorio, repetir (no / todo / una), avanzar, volumen y silencio.
- **Radio de canción** — crea una cola de pistas parecidas a partir de cualquier canción.
- **Temporizador de apagado** — temporizadores rápidos de 15, 30, 45 o 60 minutos, o una
  hora exacta (p. ej. 23:30) para pausar. El tiempo restante se muestra en el reproductor.
- **Sigue donde lo dejaste** — la cola, la pista actual y la posición se restauran por servidor.
- **Reproduciendo** — vista a pantalla completa con portada grande y visor de portada;
  en el móvil, desliza hacia abajo para cerrar.
- **Letras** — letras de tu servidor, con desplazamiento automático si están sincronizadas.
  Opcionalmente difumina las líneas alrededor de la actual, muestra la lectura fonética
  para japonés, coreano y chino, o mantén la letra junto a la cola.
- **Información de la canción** — formato, bitrate, frecuencia de muestreo, profundidad
  de bits, canales, tamaño, reproducciones, ruta y más.
- **Dos motores de reproducción** — reproductor web integrado o MPV para más formatos.
- **Calidad de streaming** — archivo original, o transcodificar a MP3 / AAC / Opus / FLAC
  con límite de bitrate opcional.
- **Salida de audio** — elige qué altavoz o auriculares usar.
- **Scrobbling** — envía las reproducciones a tu servidor o desactívalo.
- **Visualizador** — un espectro en vivo junto a la portada en Reproduciendo. Elige
  barras, bloques, espejo, onda o radial; colores del tema, sólido, degradado o arcoíris;
  ajusta sensibilidad, rango de frecuencias, número de barras, brillo y picos, o parte de
  uno de seis preajustes.
- **Discord Rich Presence** — muestra opcionalmente lo que estás escuchando.

<details>
<summary><b>Reproducción DSD (DSF / DFF)</b></summary>

Los reproductores web y de Android piden FLAC al servidor al reproducir pistas DSF y DFF.
Esta petición no aplica el límite de bitrate de StepUnder. Tu servidor debe admitir la
transcodificación a FLAC y es quien decide la frecuencia de muestreo y la profundidad de
bits. Si la frecuencia es demasiado alta para tu dispositivo, usa un perfil del servidor
que genere FLAC de 24 bits a 88,2 kHz. En Android, descarga la versión FLAC para
escucharla sin conexión. El motor MPV transmite los archivos DSD tal cual, sin pedir al
servidor que los convierta.

</details>

### 🎨 Personalización

- **Idiomas** — inglés, tailandés, chino simplificado, español, portugués, alemán y
  francés, cambiables en cualquier momento.
- **Temas** — oscuro, claro o según el sistema.
- **Liquid Glass** — paneles de cristal translúcido con desenfoque y brillo ajustables;
  en Windows la propia ventana puede ser translúcida (Acrylic o Mica).
- **Colores de acento** — morado, azul, turquesa, verde, naranja, rojo o rosa.
- **Fuentes** — la del sistema, **Inter**, **Prompt** o **Sarabun**, todas con buen soporte
  para tailandés.
- **Esquinas de portada** — portadas redondeadas o cuadradas.
- **Tamaño de pista** — filas pequeñas, medianas o grandes en listas con portada.
- **Ocultar la barra del reproductor** — se oculta mientras la cola está vacía.
- **Barra lateral plegable** — reduce la barra lateral a iconos para ganar espacio.
- **Diseño del reproductor** — barra fija abajo o flotando sobre el contenido.

### 🖥️ Experiencia de escritorio

- **Barra de título personalizada** con una ventana limpia y de aspecto nativo.
- **Instancia única** — al abrirla de nuevo se enfoca la ventana ya abierta.
- **Mezclador de volumen limpio** — una sola entrada *StepUnder* en el mezclador de Windows.
- **Actualizaciones automáticas** — actualizaciones firmadas desde GitHub Releases, con
  notas de la versión y progreso de descarga.
- **Caché de portadas** — las portadas se guardan en disco y cargan al instante, incluso
  tras reiniciar. Ajusta el tamaño máximo y la frecuencia de actualización, o vacíala desde
  **Ajustes → Caché**.
- **Ligera en memoria** — las páginas solo se cargan al abrirlas, las listas largas solo
  dibujan las filas visibles y en Windows la app libera memoria cuando está en segundo plano.

### 📱 Android

- Diseño para móvil pensado para el tacto, con la misma biblioteca y ajustes.
- Sigue sonando en segundo plano, con controles en la notificación.
- Elige la salida de audio: altavoz, Bluetooth, con cable o USB.
- Busca nuevas versiones en GitHub y abre el APK nuevo para que lo instales encima.

### 🔒 Privacidad y seguridad

- Las contraseñas se guardan en el almacén de credenciales del sistema operativo, nunca
  en un archivo de ajustes en texto plano.
- Tu música y tu cuenta se quedan en tu servidor. StepUnder no tiene backend, ni
  analíticas, ni telemetría.

## Atajos de teclado

| Tecla               | Acción                             |
| ------------------- | ---------------------------------- |
| `Space`             | Reproducir / pausar                |
| `←` / `→`           | Retroceder / avanzar               |
| `↑` / `↓`           | Subir / bajar volumen              |
| `Shift` + `←` / `→` | Pista anterior / siguiente         |
| `Esc`               | Cerrar la vista a pantalla completa |

## Instalación

Descarga el archivo para tu plataforma desde la
[**página de Releases**](https://github.com/Steper158X/StepUnder/releases/latest)
e introduce la URL de tu servidor, tu usuario y tu contraseña para empezar a escuchar.

| Plataforma               | Archivo                                           |
| ------------------------ | ------------------------------------------------- |
| Windows                  | `StepUnder_<version>_x64-setup.exe` (o `.msi`)    |
| Linux (Debian/Ubuntu)    | `StepUnder_<version>_amd64.deb`                   |
| Linux (cualquier distro) | `StepUnder_<version>_amd64.AppImage`              |
| Android                  | `StepUnder_<version>_android.apk`                 |

A partir de ahí, StepUnder se mantiene actualizado solo.

### Windows

Ejecuta el instalador y abre **StepUnder**. MPV viene incluido; no hay que instalar nada más.

### Linux

Compilado para Ubuntu 22.04 / Pop!_OS 22.04 y posteriores (x86_64).

- **.deb** (recomendado):

  ```bash
  sudo apt install ./StepUnder_*_amd64.deb
  ```

- **AppImage**: hazlo ejecutable y ábrelo. Se actualiza solo desde
  **Ajustes → Actualizaciones**.

  ```bash
  chmod +x StepUnder_*.AppImage && ./StepUnder_*.AppImage
  ```

MPV funciona sin configurar nada: el `.deb` instala libmpv como dependencia y el AppImage
lleva su propia copia. Las contraseñas guardadas van a GNOME Keyring. Los efectos
Mica/Acrylic son exclusivos de Windows.

<details>
<summary><b>¿Ventana en blanco con NVIDIA?</b></summary>

Con el controlador propietario de NVIDIA, StepUnder establece
`WEBKIT_DISABLE_DMABUF_RENDERER=1` por ti. Si la ventana sigue en blanco, ábrela con
`WEBKIT_DISABLE_DMABUF_RENDERER=1` (y, si hace falta, `WEBKIT_DISABLE_COMPOSITING_MODE=1`).

</details>

### Android

Descarga el `.apk` en tu móvil y ábrelo para instalarlo (permite instalar desde tu
navegador o gestor de archivos si Android lo pide). Las actualizaciones se comprueban al
abrir la app o desde **Ajustes → Acerca de**.

## Compilar desde el código

Necesitas [Bun](https://bun.sh/) y una [toolchain de Rust](https://rustup.rs/).

```bash
bun install
bun run tauri dev     # ejecutar en modo desarrollo
bun run tauri build   # generar un instalador
```

Otros scripts útiles:

| Comando              | Qué hace                                             |
| -------------------- | ---------------------------------------------------- |
| `bun run typecheck`  | Comprueba los tipos del frontend                     |
| `bun run test`       | Ejecuta las pruebas de reproducción, descargas y temporizador |
| `bun run mpv:fetch`  | Descarga libmpv para Windows en resources            |

En Linux, instala primero las bibliotecas del sistema:

```bash
sudo apt install libwebkit2gtk-4.1-dev libgtk-3-dev libayatana-appindicator3-dev librsvg2-dev libssl-dev libdbus-1-dev pkg-config patchelf build-essential
```

## Licencia

Publicado bajo la [licencia MIT](LICENSE).
