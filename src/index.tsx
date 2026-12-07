/* @refresh reload */
import { lazy } from "solid-js";
import { render } from "solid-js/web";
import { getCurrentWindow } from "@tauri-apps/api/window";
import App from "./App";
import "./styles/app.css";
import { isDesktopApp, isLinux } from "./lib/platform";
import { MINI_PLAYER_WINDOW } from "./lib/mini-player";

const MiniPlayer = lazy(() => import("./components/mini-player"));

// app.css trims effects that WebKitGTK renders slowly (see `data-platform`).
if (isLinux) document.documentElement.dataset.platform = "linux";

// ปิดเมนูคลิกขวาของ webview ทั้งแอป (คลิกขวา, Shift+F10, ปุ่มเมนูบนคีย์บอร์ด)
// ยกเว้น element ที่ทำเครื่องหมาย data-allow-context-menu ไว้ (เช่น แถวเพลงที่ใช้เมนูของตัวเอง)
document.addEventListener(
  "contextmenu",
  (event) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest("[data-allow-context-menu]")) return;
    event.preventDefault();
  },
  { capture: true },
);

const isMiniPlayer = isDesktopApp && getCurrentWindow().label === MINI_PLAYER_WINDOW;
render(() => isMiniPlayer ? <MiniPlayer /> : <App />, document.getElementById("root") as HTMLElement);
