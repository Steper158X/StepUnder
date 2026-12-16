<p align="center">
  <img src="src-tauri/icons/128x128.png" width="112" height="112" alt="Ícone do StepUnder" />
</p>

<h1 align="center">StepUnder</h1>

<p align="center">
  <strong>Sua música, seu servidor.</strong><br />
  Um player rápido e privado para Navidrome e servidores compatíveis com Subsonic,
  no Windows, Linux e Android.
</p>

<p align="center">
  <a href="https://github.com/Steper158X/StepUnder/releases/latest"><img alt="Última versão" src="https://img.shields.io/github/v/release/Steper158X/StepUnder?style=flat-square&color=8b5cf6" /></a>
  <img alt="Plataforma" src="https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20Android-0078d4?style=flat-square" />
  <a href="LICENSE"><img alt="Licença: MIT" src="https://img.shields.io/badge/license-MIT-22c55e?style=flat-square" /></a>
</p>

<p align="center">
  <a href="README.md">English</a> · <a href="README.th.md">ภาษาไทย</a> · <a href="README.zh.md">简体中文</a> · <a href="README.es.md">Español</a> · <strong>Português</strong> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a>
</p>

<p align="center">
  <a href="https://github.com/Steper158X/StepUnder/releases/latest"><strong>⬇️ Baixar a versão mais recente</strong></a>
</p>

<p align="center">
  <img src="docs/screenshots/home-pt.png" alt="Tela inicial do StepUnder" width="100%" />
</p>

O StepUnder se conecta ao servidor de música que você já usa e o transforma em uma
experiência de audição caprichada no computador e no celular. Sem conta na nuvem,
sem telemetria e sem uploads: tudo fica entre você e o seu servidor.

> [!IMPORTANT]
> **A v0.3.5 é a última versão do StepUnder.** O desenvolvimento continuará no [Kanso](https://github.com/Steper158X/kanso), um player de música leve, desenvolvido em Rust e com interface nativa. O áudio é reproduzido diretamente no dispositivo, sem passar pelo navegador. Ouça sua biblioteca do Navidrome ou compatível com Subsonic no Windows, Linux e Android.

## Conteúdo

- [Por que o StepUnder](#por-que-o-stepunder)
- [Capturas de tela](#capturas-de-tela)
- [Recursos](#recursos)
- [Atalhos de teclado](#atalhos-de-teclado)
- [Instalação](#instalação)
- [Compilando a partir do código](#compilando-a-partir-do-código)
- [Licença](#licença)

## Por que o StepUnder

|                                   |                                                                                            |
| --------------------------------- | ------------------------------------------------------------------------------------------ |
| 🎵 **Seu próprio servidor**       | Navidrome e qualquer servidor Subsonic / OpenSubsonic; salve vários e troque quando quiser. |
| ⬇️ **Downloads offline**          | Salve músicas, álbuns e playlists e continue ouvindo sem conexão.                          |
| 📻 **Rádio da faixa**             | Comece uma rádio infinita de músicas parecidas a partir de qualquer faixa.                 |
| 🌈 **Visualizador**               | Um espectro ao vivo em Tocando agora: cinco estilos, seis predefinições, tudo ajustável.   |
| 🌙 **Timer de desligamento**      | Pause depois de 15–60 minutos ou em um horário exato.                                      |
| 📝 **Editor de playlists completo** | Crie, edite, reordene arrastando, defina capas próprias, públicas ou privadas.           |
| 🎚️ **Dois motores de áudio**      | Player web integrado ou o motor **MPV** incluído, com mais formatos (inclusive DSD).        |
| 🎨 **Do seu jeito**               | Temas, Liquid Glass, 7 cores de destaque, 4 fontes, interface em 7 idiomas.                |
| 🔒 **Privado por design**         | Senhas no armazenamento de credenciais do sistema. Sem backend, sem analytics, sem telemetria. |

## Capturas de tela

<p align="center">
  <img src="docs/screenshots/now-playing-pt.png" alt="Tocando agora em tela cheia com letra sincronizada" width="100%" />
  <br /><sub><b>Tocando agora</b> — capa em tela cheia com letra sincronizada</sub>
</p>

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/album.png" alt="Página do álbum" /><p align="center"><sub><b>Álbum</b></sub></p></td>
    <td width="50%"><img src="docs/screenshots/playlist.png" alt="Página da playlist" /><p align="center"><sub><b>Playlist</b> — arraste para reordenar</sub></p></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/artist.png" alt="Página do artista" /><p align="center"><sub><b>Artista</b></sub></p></td>
    <td width="50%"><img src="docs/screenshots/genres.png" alt="Página de gêneros" /><p align="center"><sub><b>Gêneros</b></sub></p></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/screenshots/profile.png" alt="Perfil com estatísticas de audição" /><p align="center"><sub><b>Perfil</b> — estatísticas de audição do seu servidor</sub></p></td>
  </tr>
</table>

<table>
  <tr>
    <td width="33%"><img src="docs/screenshots/mobile-home.png" alt="Início no Android" /></td>
    <td width="33%"><img src="docs/screenshots/mobile-album.png" alt="Álbum no Android" /></td>
    <td width="33%"><img src="docs/screenshots/mobile-now-playing.png" alt="Tocando agora no Android" /></td>
  </tr>
  <tr>
    <td colspan="3"><p align="center"><sub><b>Android</b> — a mesma biblioteca, feita para o seu celular</sub></p></td>
  </tr>
</table>

<sub>As capturas usam dados de demonstração com capas geradas.</sub>

## Recursos

### 📚 Biblioteca

- **Vários servidores** — salve vários servidores e alterne entre eles quando quiser.
- **Início** — álbuns mais recentes, tocados recentemente, escolhas aleatórias e seus favoritos.
- **Escolhidas para você** — cinco músicas parecidas com uma que você curte, no início;
  toque em *Novas sugestões* para outra leva.
- **Álbuns** — navegue e ordene em páginas numeradas (← 1 2 3 … 15 16 →) ou com
  rolagem infinita; escolha em **Configurações → Aparência → Navegação de álbuns**.
- **Páginas de álbum** — brilham com uma cor tirada da capa, mostram o número de
  reproduções e separam por disco os álbuns com vários discos.
- **Artistas** — imagem, álbuns e músicas mais tocadas.
- **Gêneros** — veja todos os gêneros, filtre enquanto digita e toque um gênero inteiro
  no aleatório.
- **Favoritos** — todas as músicas, álbuns e artistas marcados com estrela em um só lugar.
- **Avaliações** — dê de 1 a 5 estrelas a músicas e álbuns pelo menu de contexto ou
  direto na página do álbum.
- **Busca** — resultados enquanto você digita, com uma prévia curta de músicas, álbuns e
  artistas na aba *Tudo* e uma lista completa paginada em cada aba.
- **Perfil** — total de reproduções, álbuns e artistas mais ouvidos, músicas mais tocadas
  e histórico recente do seu servidor.
- **Compartilhar** — clique com o botão direito em uma música para criar um link público,
  com expiração, descrição e permissão de download opcionais
  (requer `ND_ENABLESHARING=true` no Navidrome).

### ⬇️ Downloads e modo offline

- **Baixe o que quiser** — uma música, ou um álbum ou playlist inteira de uma vez.
- **Ouça offline** — músicas baixadas tocam do disco em vez de streaming e continuam
  funcionando quando o servidor ou a rede estão indisponíveis. Reconecte com um clique
  quando voltar a ficar online.
- **Página de downloads** — suas faixas salvas e o que ainda está baixando, com tentar de
  novo, cancelar e remover.
- **Baixar favoritos** — opcionalmente, baixe uma música assim que marcá-la com estrela.
- **Você escolhe o arquivo** — mantenha o original ou peça ao servidor para convertê-lo em
  um formato e bitrate menores.
- **Pasta e armazenamento** — escolha a pasta e a organização, e veja quanto espaço os
  downloads usam e quanto ainda está livre.

### 🎶 Playlists

- **Criar e editar** — nome, descrição e visibilidade pública / privada.
- **Capas próprias** — envie uma capa JPEG, PNG, WebP ou GIF (requer Navidrome 0.61+).
- **Adicione de qualquer lugar** — clique com o botão direito em qualquer música →
  *Adicionar à playlist*, com um filtro rápido para achar a certa.
- **Arraste para reordenar**, remova músicas ou exclua playlists que não usa mais.

### ▶️ Reprodução

- **Fila** — tocar agora, tocar a seguir, adicionar à fila, remover ou limpar.
- **Controles** — aleatório, repetir (desligado / todas / uma), avançar, volume e mudo.
- **Rádio da faixa** — monte uma fila de faixas parecidas a partir de qualquer música.
- **Timer de desligamento** — timers rápidos de 15, 30, 45 ou 60 minutos, ou um horário
  exato (por ex. 23:30) para pausar. O tempo restante aparece no player.
- **Continue de onde parou** — fila, faixa atual e posição são restauradas por servidor.
- **Tocando agora** — tela cheia com capa grande e visualizador de capa; no celular,
  deslize para baixo para fechar.
- **Letras** — letras do seu servidor, com rolagem automática quando sincronizadas.
  Opcionalmente desfoque as linhas ao redor da atual, mostre a leitura fonética para
  japonês, coreano e chinês, ou mantenha a letra ao lado da fila.
- **Informações da música** — formato, bitrate, taxa de amostragem, profundidade de bits,
  canais, tamanho, reproduções, caminho e mais.
- **Dois motores de reprodução** — player web integrado ou MPV para mais formatos.
- **Qualidade de streaming** — arquivo original, ou transcodificar para MP3 / AAC / Opus /
  FLAC com limite de bitrate opcional.
- **Saída de áudio** — escolha qual alto-falante ou fone usar.
- **Scrobbling** — envie as reproduções ao seu servidor ou desative.
- **Visualizador** — um espectro ao vivo ao lado da capa em Tocando agora. Escolha
  barras, blocos, espelho, onda ou radial; cores do tema, sólida, degradê ou arco-íris;
  ajuste sensibilidade, faixa de frequência, número de barras, brilho e picos, ou comece
  por uma das seis predefinições.
- **Discord Rich Presence** — mostre, se quiser, o que você está ouvindo.

<details>
<summary><b>Reprodução DSD (DSF / DFF)</b></summary>

Os players web e Android pedem FLAC ao servidor ao tocar faixas DSF e DFF. Esse pedido
não aplica o limite de bitrate do StepUnder. O servidor precisa suportar transcodificação
para FLAC e é ele quem decide a taxa de amostragem e a profundidade de bits. Se a taxa
for alta demais para o seu dispositivo, use um perfil do servidor que gere FLAC de 24 bits
a 88,2 kHz. No Android, baixe a versão FLAC para ouvir offline. O motor MPV transmite os
arquivos DSD como estão, sem pedir conversão ao servidor.

</details>

### 🎨 Personalização

- **Idiomas** — inglês, tailandês, chinês simplificado, espanhol, português, alemão e
  francês, alternáveis a qualquer momento.
- **Temas** — escuro, claro ou seguir o sistema.
- **Liquid Glass** — painéis de vidro translúcido com desfoque e brilho ajustáveis; no
  Windows a própria janela pode ser translúcida (Acrylic ou Mica).
- **Cores de destaque** — roxo, azul, turquesa, verde, laranja, vermelho ou rosa.
- **Fontes** — padrão do sistema, **Inter**, **Prompt** ou **Sarabun**, todas com bom
  suporte a tailandês.
- **Cantos da capa** — capas arredondadas ou quadradas.
- **Tamanho das faixas** — linhas pequenas, médias ou grandes em listas com capa.
- **Ocultar a barra do player** — some enquanto a fila está vazia.
- **Barra lateral recolhível** — reduza a barra lateral a ícones para ganhar espaço.
- **Layout do player** — barra fixa embaixo ou flutuando sobre o conteúdo.

### 🖥️ Experiência desktop

- **Barra de título personalizada** com uma janela limpa e com cara de nativa.
- **Instância única** — abrir de novo foca a janela que já está aberta.
- **Mixer de volume limpo** — uma única entrada *StepUnder* no mixer de volume do Windows.
- **Atualizações automáticas** — atualizações assinadas pelo GitHub Releases, com notas
  da versão e progresso do download.
- **Cache de capas** — as capas ficam salvas em disco e carregam na hora, mesmo após
  reiniciar. Defina o tamanho máximo e a frequência de atualização, ou limpe em
  **Configurações → Cache**.
- **Leve na memória** — páginas carregam só quando abertas, listas longas desenham só as
  linhas visíveis e, no Windows, o app devolve memória quando fica em segundo plano.

### 📱 Android

- Layout para celular pensado para toque, com a mesma biblioteca e configurações.
- Continua tocando em segundo plano, com controles na notificação.
- Escolha a saída de áudio: alto-falante, Bluetooth, com fio ou USB.
- Procura novas versões no GitHub e abre o novo APK para você instalar por cima.

### 🔒 Privacidade e segurança

- As senhas ficam no armazenamento de credenciais do sistema operacional, nunca em um
  arquivo de configurações em texto puro.
- Sua música e sua conta ficam no seu servidor. O StepUnder não tem backend, nem
  analytics, nem telemetria.

## Atalhos de teclado

| Tecla               | Ação                          |
| ------------------- | ----------------------------- |
| `Space`             | Tocar / pausar                |
| `←` / `→`           | Voltar / avançar              |
| `↑` / `↓`           | Aumentar / diminuir volume    |
| `Shift` + `←` / `→` | Faixa anterior / próxima      |
| `Esc`               | Fechar a tela cheia           |

## Instalação

Baixe o arquivo da sua plataforma na
[**página de Releases**](https://github.com/Steper158X/StepUnder/releases/latest)
e informe a URL do servidor, o usuário e a senha para começar a ouvir.

| Plataforma              | Arquivo                                           |
| ----------------------- | ------------------------------------------------- |
| Windows                 | `StepUnder_<version>_x64-setup.exe` (ou `.msi`)   |
| Linux (Debian/Ubuntu)   | `StepUnder_<version>_amd64.deb`                   |
| Linux (qualquer distro) | `StepUnder_<version>_amd64.AppImage`              |
| Android                 | `StepUnder_<version>_android.apk`                 |

Depois disso, o StepUnder se mantém atualizado sozinho.

### Windows

Execute o instalador e abra o **StepUnder**. O MPV já vem incluído; não há mais nada para
instalar.

### Linux

Compilado para Ubuntu 22.04 / Pop!_OS 22.04 e mais recentes (x86_64).

- **.deb** (recomendado):

  ```bash
  sudo apt install ./StepUnder_*_amd64.deb
  ```

- **AppImage**: torne-o executável e rode. Ele se atualiza sozinho em
  **Configurações → Atualizações**.

  ```bash
  chmod +x StepUnder_*.AppImage && ./StepUnder_*.AppImage
  ```

O MPV funciona sem configuração: o `.deb` instala a libmpv como dependência e o AppImage
traz sua própria cópia. As senhas salvas vão para o GNOME Keyring. Os efeitos
Mica/Acrylic são exclusivos do Windows.

<details>
<summary><b>Janela em branco com NVIDIA?</b></summary>

Com o driver proprietário da NVIDIA, o StepUnder define
`WEBKIT_DISABLE_DMABUF_RENDERER=1` para você. Se a janela continuar em branco, abra com
`WEBKIT_DISABLE_DMABUF_RENDERER=1` (e, se precisar, `WEBKIT_DISABLE_COMPOSITING_MODE=1`).

</details>

### Android

Baixe o `.apk` no celular e abra para instalar (permita instalações pelo navegador ou
gerenciador de arquivos se o Android pedir). As atualizações são verificadas ao abrir o
app ou em **Configurações → Sobre**.

## Compilando a partir do código

Você vai precisar do [Bun](https://bun.sh/) e de uma [toolchain Rust](https://rustup.rs/).

```bash
bun install
bun run tauri dev     # rodar em modo de desenvolvimento
bun run tauri build   # gerar um instalador
```

Outros scripts úteis:

| Comando              | O que faz                                          |
| -------------------- | -------------------------------------------------- |
| `bun run typecheck`  | Verifica os tipos do frontend                      |
| `bun run test`       | Roda os testes de reprodução, downloads e timer    |
| `bun run mpv:fetch`  | Baixa a libmpv para Windows em resources           |

No Linux, instale antes as bibliotecas do sistema:

```bash
sudo apt install libwebkit2gtk-4.1-dev libgtk-3-dev libayatana-appindicator3-dev librsvg2-dev libssl-dev libdbus-1-dev pkg-config patchelf build-essential
```

## Licença

Publicado sob a [licença MIT](LICENSE).
