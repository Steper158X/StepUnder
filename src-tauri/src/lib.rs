#[cfg(windows)]
mod audio_session;
mod cover_cache;
mod discord;
mod downloads;
mod mpv;

#[cfg(not(target_os = "android"))]
use keyring::Entry;
use tauri::webview::{PageLoadEvent, PermissionKind, PermissionResponse};
use tauri::Manager;

#[cfg(target_os = "android")]
use android_secrets::{delete_secret, get_secret, save_secret};

#[cfg(not(target_os = "android"))]
#[tauri::command]
fn save_secret(service: String, account: String, secret: String) -> Result<(), String> {
    let entry = Entry::new(&service, &account).map_err(|error| error.to_string())?;
    entry
        .set_password(&secret)
        .map_err(|error| error.to_string())
}

#[cfg(not(target_os = "android"))]
#[tauri::command]
fn get_secret(service: String, account: String) -> Result<Option<String>, String> {
    let entry = Entry::new(&service, &account).map_err(|error| error.to_string())?;
    match entry.get_password() {
        Ok(secret) => Ok(Some(secret)),
        Err(keyring::Error::NoEntry) => Ok(None),
        Err(error) => Err(error.to_string()),
    }
}

#[cfg(not(target_os = "android"))]
#[tauri::command]
fn delete_secret(service: String, account: String) -> Result<(), String> {
    let entry = Entry::new(&service, &account).map_err(|error| error.to_string())?;
    match entry.delete_credential() {
        Ok(()) => Ok(()),
        Err(keyring::Error::NoEntry) => Ok(()),
        Err(error) => Err(error.to_string()),
    }
}

/// Android has no keyring backend, so secrets live in a JSON file inside the
/// app's private data folder, which other apps cannot read.
#[cfg(target_os = "android")]
mod android_secrets {
    use std::collections::HashMap;
    use std::path::PathBuf;
    use tauri::{AppHandle, Manager};

    fn file(app: &AppHandle) -> Result<PathBuf, String> {
        let dir = app.path().app_data_dir().map_err(|error| error.to_string())?;
        std::fs::create_dir_all(&dir).map_err(|error| error.to_string())?;
        Ok(dir.join("secrets.json"))
    }

    fn load(app: &AppHandle) -> Result<HashMap<String, String>, String> {
        match std::fs::read(file(app)?) {
            Ok(bytes) => serde_json::from_slice(&bytes).map_err(|error| error.to_string()),
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(HashMap::new()),
            Err(error) => Err(error.to_string()),
        }
    }

    fn store(app: &AppHandle, secrets: &HashMap<String, String>) -> Result<(), String> {
        let bytes = serde_json::to_vec(secrets).map_err(|error| error.to_string())?;
        std::fs::write(file(app)?, bytes).map_err(|error| error.to_string())
    }

    fn key(service: &str, account: &str) -> String {
        format!("{service}\u{0}{account}")
    }

    #[tauri::command]
    pub fn save_secret(
        app: AppHandle,
        service: String,
        account: String,
        secret: String,
    ) -> Result<(), String> {
        let mut secrets = load(&app)?;
        secrets.insert(key(&service, &account), secret);
        store(&app, &secrets)
    }

    #[tauri::command]
    pub fn get_secret(
        app: AppHandle,
        service: String,
        account: String,
    ) -> Result<Option<String>, String> {
        Ok(load(&app)?.remove(&key(&service, &account)))
    }

    #[tauri::command]
    pub fn delete_secret(app: AppHandle, service: String, account: String) -> Result<(), String> {
        let mut secrets = load(&app)?;
        if secrets.remove(&key(&service, &account)).is_some() {
            store(&app, &secrets)?;
        }
        Ok(())
    }
}

/// Asks WebView2 to trim its working set while the window is minimized and
/// restores the normal target when it comes back. Scripts (and the built-in
/// audio engine) keep running either way.
#[cfg(windows)]
fn set_webview_memory_low(window: &tauri::Window, low: bool) {
    use webview2_com::Microsoft::Web::WebView2::Win32::{
        ICoreWebView2_19, COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_LOW,
        COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_NORMAL,
    };
    use windows_core::Interface;

    let Some(webview) = window.app_handle().get_webview_window(window.label()) else {
        return;
    };
    let level = if low {
        COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_LOW
    } else {
        COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_NORMAL
    };
    let _ = webview.with_webview(move |platform| unsafe {
        // Older WebView2 runtimes lack ICoreWebView2_19; ignore them.
        if let Ok(core) = platform.controller().CoreWebView2()
            && let Ok(core) = core.cast::<ICoreWebView2_19>()
        {
            let _ = core.SetMemoryUsageTargetLevel(level);
        }
    });
}

/// Bumped on every focus/minimize change so a pending "go low" from an earlier
/// blur is dropped once the window comes back.
#[cfg(windows)]
static MEMORY_TARGET_GENERATION: std::sync::atomic::AtomicU64 =
    std::sync::atomic::AtomicU64::new(0);

/// How long the window must stay in the background before WebView2 is asked
/// to trim, so quick alt-tabs don't throw away decoded images and tiles.
#[cfg(windows)]
const BACKGROUND_TRIM_DELAY: std::time::Duration = std::time::Duration::from_secs(30);

/// Minimized: trim right away. Unfocused (but maybe still visible, e.g. on a
/// second monitor): trim after `BACKGROUND_TRIM_DELAY`. Focused: normal.
#[cfg(windows)]
fn update_webview_memory_target(window: &tauri::Window) {
    use std::sync::atomic::Ordering;

    let generation = MEMORY_TARGET_GENERATION.fetch_add(1, Ordering::SeqCst) + 1;
    let minimized = window.is_minimized().unwrap_or(false);
    let focused = window.is_focused().unwrap_or(true);

    if minimized {
        set_webview_memory_low(window, true);
    } else if focused {
        set_webview_memory_low(window, false);
    } else {
        let window = window.clone();
        std::thread::spawn(move || {
            std::thread::sleep(BACKGROUND_TRIM_DELAY);
            if MEMORY_TARGET_GENERATION.load(Ordering::SeqCst) == generation
                && !window.is_focused().unwrap_or(true)
            {
                set_webview_memory_low(&window, true);
            }
        });
    }
}

#[cfg(windows)]
use audio_session::claim_audio_sessions;

/// Only Windows splits the webview's audio into a separate mixer entry.
#[cfg(not(windows))]
#[tauri::command]
fn claim_audio_sessions() {}

#[cfg(desktop)]
const MINI_PLAYER: &str = "mini-player";

// Building a webview from a synchronous IPC handler can deadlock on Windows.
#[tauri::command]
async fn open_mini_player(window: tauri::WebviewWindow, always_on_top: bool) -> Result<(), String> {
    #[cfg(desktop)]
    {
        if window.label() != "main" {
            return Err("Only the main window can open the Mini Player".into());
        }
        let app = window.app_handle();
        if let Some(mini) = app.get_webview_window(MINI_PLAYER) {
            mini.unminimize().map_err(|err| err.to_string())?;
            mini.show().map_err(|err| err.to_string())?;
            return mini.set_focus().map_err(|err| err.to_string());
        }
        let builder = tauri::WebviewWindowBuilder::new(
            app,
            MINI_PLAYER,
            tauri::WebviewUrl::App("index.html".into()),
        )
        .title("StepUnder Mini Player")
        .inner_size(340.0, 174.0)
        .resizable(false)
        .decorations(false)
        .always_on_top(always_on_top);

        #[cfg(windows)]
        let builder = {
            // Keep the webview transparent so it can show Acrylic or Mica.
            // Windows webviews sharing a profile must use the same browser args.
            let builder = builder.transparent(true);
            match app
                .config()
                .app
                .windows
                .iter()
                .find(|config| config.label == window.label())
                .and_then(|config| config.additional_browser_args.as_deref())
            {
                Some(args) => builder.additional_browser_args(args),
                None => builder,
            }
        };

        builder.build().map(|_| ()).map_err(|err| err.to_string())
    }
    #[cfg(not(desktop))]
    {
        let _ = (window, always_on_top);
        Err("Mini Player is available on desktop only".into())
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    // WebKitGTK's DMA-BUF renderer shows a blank/white window with NVIDIA's
    // proprietary driver (common on Pop!_OS). Its fallback copies every frame
    // through shared memory, which makes scrolling and animations stutter, so
    // only use it there. Set WEBKIT_DISABLE_DMABUF_RENDERER=1 or =0 to force
    // either way. Runs before any thread is spawned, so set_var is sound.
    #[cfg(target_os = "linux")]
    if std::env::var_os("WEBKIT_DISABLE_DMABUF_RENDERER").is_none()
        && std::path::Path::new("/proc/driver/nvidia/version").exists()
    {
        unsafe { std::env::set_var("WEBKIT_DISABLE_DMABUF_RENDERER", "1") };
    }

    let builder = tauri::Builder::default();

    // Must be the first plugin registered. A second launch exits immediately
    // and brings the already-running window to the front instead.
    #[cfg(desktop)]
    let builder = builder.plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
        if let Some(window) = app.get_webview_window("main") {
            let _ = window.unminimize();
            let _ = window.show();
            let _ = window.set_focus();
        }
    }));

    #[cfg(desktop)]
    let builder = builder.plugin(tauri_plugin_updater::Builder::new().build());

    let app = builder
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_dialog::init())
        .manage(mpv::MpvManager::default())
        .manage(discord::DiscordManager::default())
        .manage(downloads::DownloadManager::default())
        .manage(cover_cache::CoverCache::default())
        // The page sends the saved cache settings at startup
        // (`cover_cache_configure`), which also trims the cache.
        .register_asynchronous_uri_scheme_protocol(cover_cache::SCHEME, cover_cache::handle)
        // A webview reload (F5, dev-server reload) tears down the page but not
        // libmpv, so stop the engine before the new document starts.
        .on_page_load(|webview, payload| {
            if webview.label() == "main" && matches!(payload.event(), PageLoadEvent::Started) {
                // The mini player is a remote for this document, not a second player.
                #[cfg(desktop)]
                if let Some(mini) = webview.app_handle().get_webview_window(MINI_PLAYER) {
                    let _ = mini.destroy();
                }
                webview
                    .app_handle()
                    .state::<mpv::MpvManager>()
                    .stop_if_running();
            }
        })
        // Chromium only reveals the full speaker list after getUserMedia has
        // succeeded once. The UI asks for that explicitly and immediately stops
        // the stream; only audio-output devices are ever shown.
        .on_permission_request(|_webview, kind| match kind {
            PermissionKind::Microphone => PermissionResponse::Allow,
            _ => PermissionResponse::Default,
        })
        .on_window_event(|_window, _event| {
            #[cfg(desktop)]
            if matches!(_event, tauri::WindowEvent::Destroyed) {
                let app = _window.app_handle();
                if _window.label() == "main" {
                    if let Some(mini) = app.get_webview_window(MINI_PLAYER) {
                        let _ = mini.destroy();
                    }
                } else if _window.label() == MINI_PLAYER {
                    use tauri::Emitter;
                    let _ = app.emit_to("main", "mini-player-closed", ());
                }
            }
            #[cfg(windows)]
            match _event {
                tauri::WindowEvent::Resized(_) | tauri::WindowEvent::Focused(_) => {
                    update_webview_memory_target(_window);
                }
                _ => {}
            }
        })
        .invoke_handler(tauri::generate_handler![
            save_secret,
            get_secret,
            delete_secret,
            claim_audio_sessions,
            open_mini_player,
            mpv::mpv_status,
            mpv::mpv_ensure,
            mpv::mpv_load,
            mpv::mpv_pause,
            mpv::mpv_seek,
            mpv::mpv_set_volume,
            mpv::mpv_set_mute,
            mpv::mpv_stop,
            mpv::mpv_audio_devices,
            mpv::mpv_set_audio_device,
            discord::discord_update_presence,
            discord::discord_clear_presence,
            downloads::download_enqueue,
            downloads::download_cancel,
            downloads::download_set_concurrency,
            downloads::download_delete,
            downloads::download_missing,
            downloads::download_disk_space,
            downloads::default_download_dir,
            downloads::allow_asset_dir,
            downloads::pick_download_dir,
            downloads::reveal_download,
            cover_cache::cover_cache_stats,
            cover_cache::cover_cache_clear,
            cover_cache::cover_cache_configure,
            cover_cache::cover_cache_dir
        ])
        .build(tauri::generate_context!())
        .expect("error while building tauri application");

    app.run(|app_handle, event| {
        if let tauri::RunEvent::Exit = event {
            app_handle.state::<mpv::MpvManager>().shutdown();
            app_handle.state::<discord::DiscordManager>().shutdown();
        }
    });
}
