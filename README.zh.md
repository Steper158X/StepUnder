<p align="center">
  <img src="src-tauri/icons/128x128.png" width="112" height="112" alt="StepUnder 图标" />
</p>

<h1 align="center">StepUnder</h1>

<p align="center">
  <strong>你的音乐，你的服务器。</strong><br />
  一款快速、私密的播放器，适用于 Navidrome 和兼容 Subsonic 的服务器——
  支持 Windows、Linux 和 Android。
</p>

<p align="center">
  <a href="https://github.com/Steper158X/StepUnder/releases/latest"><img alt="最新版本" src="https://img.shields.io/github/v/release/Steper158X/StepUnder?style=flat-square&color=8b5cf6" /></a>
  <img alt="平台" src="https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20Android-0078d4?style=flat-square" />
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-22c55e?style=flat-square" /></a>
</p>

<p align="center">
  <a href="README.md">English</a> · <a href="README.th.md">ภาษาไทย</a> · <strong>简体中文</strong> · <a href="README.es.md">Español</a> · <a href="README.pt.md">Português</a> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a>
</p>

<p align="center">
  <a href="https://github.com/Steper158X/StepUnder/releases/latest"><strong>⬇️ 下载最新版本</strong></a>
</p>

<p align="center">
  <img src="docs/screenshots/home-zh.png" alt="StepUnder 首页" width="100%" />
</p>

StepUnder 连接你已经在运行的音乐服务器，在电脑和手机上带来精致的听歌体验。
无需云账号、没有遥测、不上传任何内容——一切只在你和你的服务器之间。

> [!IMPORTANT]
> **v0.3.5 是 StepUnder 的最终版本。** 后续开发将转移到 [Kanso](https://github.com/Steper158X/kanso)，一款使用 Rust 开发、采用原生界面的轻量音乐播放器。音频直接在设备上播放，无需浏览器。你可以在 Windows、Linux 和 Android 上收听 Navidrome 或兼容 Subsonic 的曲库。

## 目录

- [为什么选择 StepUnder](#为什么选择-stepunder)
- [截图](#截图)
- [功能](#功能)
- [键盘快捷键](#键盘快捷键)
- [安装](#安装)
- [从源码构建](#从源码构建)
- [许可证](#许可证)

## 为什么选择 StepUnder

|                     |                                                                         |
| ------------------- | ----------------------------------------------------------------------- |
| 🎵 **你自己的服务器** | Navidrome 及任何 Subsonic / OpenSubsonic 服务器——可保存多个并随时切换。     |
| ⬇️ **离线下载**      | 保存歌曲、专辑和播放列表，没有网络也能继续播放。                              |
| 📻 **单曲电台**      | 从任意歌曲开始，无限播放相似歌曲。                                          |
| 🌈 **可视化效果**    | “正在播放”中的实时频谱——5 种样式、6 个预设，全面可调。                          |
| 🌙 **睡眠定时**      | 15–60 分钟后暂停，或在指定时间暂停。                                        |
| 📝 **完整的播放列表编辑** | 创建、编辑、拖动排序、自定义封面、公开或私密。                            |
| 🎚️ **两种音频引擎**   | 内置网页播放器，或随附的 **MPV** 引擎，支持更多格式（包括 DSD）。               |
| 🎨 **随心定制**      | 主题、Liquid Glass、7 种强调色、4 种字体、7 种界面语言。                      |
| 🔒 **隐私优先**      | 密码保存在系统凭据存储中。无后端、无统计分析、无遥测。                          |

## 截图

<p align="center">
  <img src="docs/screenshots/now-playing-zh.png" alt="全屏正在播放与同步歌词" width="100%" />
  <br /><sub><b>正在播放</b>——全屏封面与同步歌词</sub>
</p>

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/album.png" alt="专辑页面" /><p align="center"><sub><b>专辑</b></sub></p></td>
    <td width="50%"><img src="docs/screenshots/playlist.png" alt="播放列表页面" /><p align="center"><sub><b>播放列表</b>——拖动排序</sub></p></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/artist.png" alt="艺人页面" /><p align="center"><sub><b>艺人</b></sub></p></td>
    <td width="50%"><img src="docs/screenshots/genres.png" alt="流派页面" /><p align="center"><sub><b>流派</b></sub></p></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/screenshots/profile.png" alt="个人资料与收听统计" /><p align="center"><sub><b>个人资料</b>——来自服务器的收听统计</sub></p></td>
  </tr>
</table>

<table>
  <tr>
    <td width="33%"><img src="docs/screenshots/mobile-home.png" alt="Android 上的首页" /></td>
    <td width="33%"><img src="docs/screenshots/mobile-album.png" alt="Android 上的专辑" /></td>
    <td width="33%"><img src="docs/screenshots/mobile-now-playing.png" alt="Android 上的正在播放" /></td>
  </tr>
  <tr>
    <td colspan="3"><p align="center"><sub><b>Android</b>——同一个音乐库，为手机而设计</sub></p></td>
  </tr>
</table>

<sub>截图使用演示数据和生成的封面。</sub>

## 功能

### 📚 音乐库

- **多个服务器**——保存多个服务器并随时切换。
- **首页**——最新专辑、最近播放、随机推荐和你的收藏。
- **为你推荐**——首页上 5 首与你喜欢的歌曲相似的歌；点击 *换一批* 获取新推荐。
- **专辑**——浏览和排序，可选择分页显示（← 1 2 3 … 15 16 →）或无限滚动；
  在 **设置 → 外观 → 专辑浏览方式** 中选择。
- **专辑页面**——取自封面的光晕色彩，显示播放次数，多碟专辑按碟分组。
- **艺人**——艺人图片、专辑和最常播放的歌曲。
- **流派**——浏览所有流派，输入即可筛选，并可随机播放整个流派。
- **收藏**——所有加星的歌曲、专辑和艺人集中在一处。
- **评分**——在右键菜单或专辑页面上为歌曲和专辑评 1 到 5 星。
- **搜索**——输入即出结果；*全部* 标签页显示歌曲、专辑和艺人的简短预览，
  各标签页显示完整的分页列表。
- **个人资料**——来自服务器的总播放次数、热门专辑、热门艺人、最常播放的歌曲和最近记录。
- **分享**——右键歌曲即可创建公开链接，可设置过期时间、描述和下载权限
  （需要在 Navidrome 中设置 `ND_ENABLESHARING=true`）。

### ⬇️ 下载与离线

- **随意下载**——单首歌曲，或一次下载整张专辑或播放列表。
- **离线播放**——已下载的歌曲从本地文件播放而不是串流，服务器或网络不可用时也能播放。
  恢复联网后一键重新连接。
- **下载页面**——已保存的曲目和正在下载的内容，支持重试、取消和删除。
- **下载收藏**——可选择在加星时立即下载歌曲。
- **自选文件**——保留原始文件，或让服务器转换为更小的格式和码率。
- **文件夹与存储**——选择下载文件夹及其结构，查看下载占用和剩余空间。

### 🎶 播放列表

- **创建与编辑**——名称、描述以及公开 / 私密。
- **自定义封面**——上传 JPEG、PNG、WebP 或 GIF 封面（需要 Navidrome 0.61+）。
- **随处添加**——右键任意歌曲 → *添加到播放列表*，带快速筛选。
- **拖动排序**、移除歌曲，或删除不再需要的播放列表。

### ▶️ 播放

- **队列**——立即播放、下一首播放、加入队列、移除或清空。
- **控制**——随机、循环（关闭 / 全部 / 单曲）、进度、音量和静音。
- **单曲电台**——从任意歌曲生成相似曲目的队列。
- **睡眠定时**——快速选择 15、30、45 或 60 分钟，或设定具体时间（如晚上 11:30）暂停播放。
  剩余时间显示在播放栏中。
- **从上次停下的地方继续**——队列、当前曲目和播放位置按服务器分别恢复。
- **正在播放**——全屏大封面与封面查看器；手机上向下滑动即可关闭。
- **歌词**——来自服务器的歌词，有同步歌词时自动滚动。可模糊当前行周围的歌词、
  为日语、韩语和中文显示读音，或将歌词显示在队列旁边。
- **歌曲信息**——格式、码率、采样率、位深、声道、文件大小、播放次数、路径等。
- **两种播放引擎**——内置网页播放器，或支持更多格式的 MPV。
- **串流音质**——原始文件，或转码为 MP3 / AAC / Opus / FLAC，可设码率上限。
- **音频输出**——选择使用哪个扬声器或耳机。
- **Scrobble**——向服务器报告播放记录，或关闭此功能。
- **可视化效果**——在“正在播放”中封面旁显示实时频谱。可选柱状、方块、镜像、波形或环形；
  主题色、纯色、渐变或彩虹色；可调节灵敏度、频率范围、柱数、光晕和峰值帽，或从 6 个预设开始。
- **Discord Rich Presence**——可选择显示你正在听的歌曲。

<details>
<summary><b>DSD 播放（DSF / DFF）</b></summary>

网页播放器和 Android 播放器在播放 DSF 和 DFF 曲目时会向服务器请求 FLAC。
该请求不受 StepUnder 码率上限的限制。服务器必须支持 FLAC 转码，并由服务器决定输出的
采样率和位深。如果采样率对你的设备来说过高，请使用输出 24-bit / 88.2 kHz FLAC 的服务器配置。
在 Android 上，请下载 FLAC 版本用于离线播放。MPV 引擎会直接串流原始 DSD 文件，
不要求服务器转换。

</details>

### 🎨 个性化

- **语言**——英语、泰语、简体中文、西班牙语、葡萄牙语、德语和法语，随时切换。
- **主题**——深色、浅色或跟随系统。
- **Liquid Glass**——半透明玻璃面板，可调节模糊和亮度；在 Windows 上窗口本身也可以透明
  （Acrylic 或 Mica）。
- **强调色**——紫、蓝、青、绿、橙、红或粉。
- **字体**——系统默认、**Inter**、**Prompt** 或 **Sarabun**，均能良好显示泰文。
- **封面圆角**——圆角或直角封面。
- **歌曲行大小**——带封面的歌曲列表可选小、中、大。
- **自动隐藏播放栏**——队列为空时隐藏播放栏。
- **可折叠侧边栏**——将侧边栏收起为图标，腾出更多空间。
- **播放栏布局**——固定在底部，或悬浮于内容之上。

### 🖥️ 桌面体验

- **自定义标题栏**，窗口简洁且有原生质感。
- **单实例**——再次启动会聚焦已打开的窗口。
- **整洁的音量合成器**——在 Windows 音量合成器中只显示一个 *StepUnder* 条目。
- **自动更新**——来自 GitHub Releases 的签名应用内更新，附带更新说明和下载进度。
- **封面缓存**——封面保存在磁盘上，即使重启也能立即加载。可设置大小上限和刷新频率，
  或在 **设置 → 缓存** 中清除。
- **内存占用低**——页面仅在打开时加载，长列表只渲染屏幕上的行，
  在 Windows 上应用处于后台时会释放内存。

### 📱 Android

- 为触控设计的手机界面，音乐库和设置保持一致。
- 后台持续播放，通知栏中有播放控制。
- 选择音频输出：扬声器、蓝牙、有线或 USB。
- 从 GitHub 检查新版本，并打开新的 APK 供你覆盖安装。

### 🔒 隐私与安全

- 密码保存在操作系统的凭据存储中，绝不写入明文设置文件。
- 你的音乐和账号留在你的服务器上。StepUnder 没有后端、没有统计分析、没有遥测。

## 键盘快捷键

| 按键                 | 操作              |
| ------------------- | ---------------- |
| `Space`             | 播放 / 暂停       |
| `←` / `→`           | 后退 / 快进       |
| `↑` / `↓`           | 音量增 / 减       |
| `Shift` + `←` / `→` | 上一首 / 下一首    |
| `Esc`               | 关闭全屏视图       |

## 安装

从 [**Releases 页面**](https://github.com/Steper158X/StepUnder/releases/latest)
下载适合你平台的文件，然后输入服务器地址、用户名和密码即可开始收听。

| 平台                   | 文件                                              |
| --------------------- | ------------------------------------------------ |
| Windows               | `StepUnder_<version>_x64-setup.exe`（或 `.msi`）  |
| Linux（Debian/Ubuntu） | `StepUnder_<version>_amd64.deb`                  |
| Linux（任意发行版）      | `StepUnder_<version>_amd64.AppImage`             |
| Android               | `StepUnder_<version>_android.apk`                |

之后 StepUnder 会自动保持最新。

### Windows

运行安装程序并启动 **StepUnder**。MPV 已随附，无需额外安装。

### Linux

适用于 Ubuntu 22.04 / Pop!_OS 22.04 及更新版本（x86_64）。

- **.deb**（推荐）：

  ```bash
  sudo apt install ./StepUnder_*_amd64.deb
  ```

- **AppImage**：添加可执行权限后运行。可在 **设置 → 更新** 中自动更新。

  ```bash
  chmod +x StepUnder_*.AppImage && ./StepUnder_*.AppImage
  ```

MPV 开箱即用：`.deb` 会将 libmpv 作为依赖安装，AppImage 自带一份。
保存的密码存入 GNOME Keyring。Mica/Acrylic 效果仅限 Windows。

<details>
<summary><b>NVIDIA 显卡上窗口空白？</b></summary>

使用 NVIDIA 专有驱动时，StepUnder 会自动设置 `WEBKIT_DISABLE_DMABUF_RENDERER=1`。
如果窗口仍然空白，请用 `WEBKIT_DISABLE_DMABUF_RENDERER=1` 启动
（必要时再加上 `WEBKIT_DISABLE_COMPOSITING_MODE=1`）。

</details>

### Android

在手机上下载 `.apk` 并打开安装（如果 Android 提示，请允许从浏览器或文件管理器安装）。
启动时会检查更新，也可以在 **设置 → 关于** 中手动检查。

## 从源码构建

需要 [Bun](https://bun.sh/) 和 [Rust 工具链](https://rustup.rs/)。

```bash
bun install
bun run tauri dev     # 以开发模式运行
bun run tauri build   # 构建安装包
```

其他常用脚本：

| 命令                  | 作用                               |
| -------------------- | --------------------------------- |
| `bun run typecheck`  | 前端类型检查                         |
| `bun run test`       | 运行播放、下载和定时器测试              |
| `bun run mpv:fetch`  | 下载 Windows 版 libmpv 到 resources |

在 Linux 上请先安装系统库：

```bash
sudo apt install libwebkit2gtk-4.1-dev libgtk-3-dev libayatana-appindicator3-dev librsvg2-dev libssl-dev libdbus-1-dev pkg-config patchelf build-essential
```

## 许可证

基于 [MIT 许可证](LICENSE) 发布。
