"""
DataLens AI — Professional Automated Demo Recorder (1920x1080, 30fps, H.264 MP4 + GIF).

Requirements:
- Local DataLens AI running (`npm run dev` -> http://localhost:5173 + http://127.0.0.1:8787)
- Active Groq API key configured in `.env`
- Installed Chrome or Edge (reused via `channel`; no extra browser download)
- Python packages: `playwright`, `imageio-ffmpeg` (or `ffmpeg` on PATH)

Outputs:
- docs/demo/datalens-demo.mp4
- docs/demo/datalens-demo.gif
- docs/screenshots/dashboard-correlation.png
- docs/screenshots/runtime-console.png
"""

from __future__ import annotations

import json
import re
import shutil
import subprocess
import sys
import urllib.request
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import Page, expect, sync_playwright

APP_URL = "http://localhost:5173"
CONFIG_URL = "http://localhost:5173/api/config"
VIEWPORT = {"width": 1920, "height": 1080}

DEMO_QUERY = (
    "Analiza la correlación entre los ingresos y la utilidad durante 2026. "
    "Identifica la intensidad y dirección de la relación, presenta visualizaciones "
    "estadísticas y genera recomendaciones empresariales respaldadas por evidencia."
)

CURSOR_INIT_SCRIPT = """
(() => {
  window.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('__dl_cursor')) return;
    const cursor = document.createElement('div');
    cursor.id = '__dl_cursor';
    Object.assign(cursor.style, {
      position: 'fixed',
      left: '960px',
      top: '540px',
      width: '20px',
      height: '20px',
      marginLeft: '-3px',
      marginTop: '-2px',
      pointerEvents: 'none',
      zIndex: '2147483647',
      transition: 'transform 0.08s ease-out',
      filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.55))',
    });
    cursor.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none">
      <path d="M4 2L20 11.5L12.2 13.4L8.5 20.5L4 2Z" fill="#FAFAFA" stroke="#4F46E5" stroke-width="1.8" stroke-linejoin="round"/>
    </svg>`;
    document.body.appendChild(cursor);

    window.addEventListener('mousemove', (e) => {
      cursor.style.left = e.clientX + 'px';
      cursor.style.top = e.clientY + 'px';
    }, { passive: true });

    window.addEventListener('mousedown', () => {
      cursor.style.transform = 'scale(0.84)';
    }, { passive: true });

    window.addEventListener('mouseup', () => {
      cursor.style.transform = 'scale(1)';
    }, { passive: true });
  });
})();
"""


def resolve_ffmpeg() -> str:
    exe = shutil.which("ffmpeg")
    if exe:
        return exe
    try:
        import imageio_ffmpeg  # type: ignore

        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception as exc:
        raise RuntimeError("FFmpeg not found on PATH or via imageio-ffmpeg.") from exc


def verify_live_backend() -> dict:
    req = urllib.request.Request(CONFIG_URL, method="GET")
    with urllib.request.urlopen(req, timeout=10) as resp:
        if resp.status != 200:
            raise RuntimeError(f"/api/config returned HTTP {resp.status}")
        cfg = json.loads(resp.read().decode("utf-8"))
    if cfg.get("provider") != "groq":
        raise RuntimeError(
            f"Expected active provider 'groq' for real demo, got '{cfg.get('provider')}'."
        )
    return cfg


def launch_installed_browser(pw):
    for channel in ("chrome", "msedge"):
        try:
            print(f"[Recorder] Launching installed browser channel='{channel}'...")
            return pw.chromium.launch(
                channel=channel,
                headless=True,
                args=["--disable-dev-shm-usage", "--font-render-hinting=none"],
            )
        except Exception as exc:
            print(f"[Recorder] Channel '{channel}' unavailable: {exc}")
    return pw.chromium.launch(headless=True)


def move_to_locator(page: Page, locator, steps: int = 28) -> None:
    box = locator.bounding_box()
    if not box:
        return
    tx = box["x"] + box["width"] * 0.5
    ty = box["y"] + box["height"] * 0.5
    page.mouse.move(tx, ty, steps=steps)


def smooth_scroll_main(page: Page, target_top: float, duration_ms: int = 1600) -> None:
    page.evaluate(
        """([target, duration]) => new Promise((resolve) => {
            const el = document.querySelector('main');
            if (!el) return resolve();
            const start = el.scrollTop;
            const change = target - start;
            const t0 = performance.now();
            function easeInOutCubic(t) {
              return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
            }
            function frame(now) {
              const elapsed = now - t0;
              const progress = Math.min(1, elapsed / duration);
              el.scrollTop = start + change * easeInOutCubic(progress);
              if (progress < 1) requestAnimationFrame(frame);
              else resolve();
            }
            requestAnimationFrame(frame);
        })""",
        [target_top, duration_ms],
    )
    page.wait_for_timeout(150)


def scroll_locator_into_main(page: Page, selector: str, offset: int = -40, duration_ms: int = 1600) -> None:
    target = page.evaluate(
        """([sel, off]) => {
            const main = document.querySelector('main');
            const targetEl = document.querySelector(sel);
            if (!main || !targetEl) return null;
            const mainRect = main.getBoundingClientRect();
            const rect = targetEl.getBoundingClientRect();
            return Math.max(0, main.scrollTop + (rect.top - mainRect.top) + off);
        }""",
        [selector, offset],
    )
    if target is not None:
        smooth_scroll_main(page, float(target), duration_ms=duration_ms)


def clean_screenshot(page: Page, path: Path) -> None:
    page.evaluate(
        "() => { const c = document.getElementById('__dl_cursor'); if (c) c.style.display = 'none'; }"
    )
    page.screenshot(path=str(path), full_page=False)
    page.evaluate(
        "() => { const c = document.getElementById('__dl_cursor'); if (c) c.style.display = 'block'; }"
    )


def probe_media(ffmpeg_exe: str, media_path: Path) -> str:
    proc = subprocess.run(
        [ffmpeg_exe, "-i", str(media_path)],
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        check=False,
    )
    return proc.stdout


def main() -> int:
    root = Path(__file__).resolve().parent.parent
    demo_dir = root / "docs" / "demo"
    screens_dir = root / "docs" / "screenshots"
    demo_dir.mkdir(parents=True, exist_ok=True)
    screens_dir.mkdir(parents=True, exist_ok=True)

    mp4_path = demo_dir / "datalens-demo.mp4"
    gif_path = demo_dir / "datalens-demo.gif"
    shot_dashboard = screens_dir / "dashboard-correlation.png"
    shot_console = screens_dir / "runtime-console.png"

    ffmpeg_exe = resolve_ffmpeg()
    cfg = verify_live_backend()
    print(f"[Recorder] Verified live backend: provider={cfg.get('provider')} model={cfg.get('defaultModel')}")

    with TemporaryDirectory() as temp_dir, sync_playwright() as pw:
        browser = launch_installed_browser(pw)
        context = browser.new_context(
            viewport=VIEWPORT,
            screen=VIEWPORT,
            device_scale_factor=1,
            color_scheme="dark",
            locale="es-PE",
            record_video_dir=temp_dir,
            record_video_size=VIEWPORT,
        )
        context.add_init_script("localStorage.setItem('datalens-theme', 'dark');")
        context.add_init_script(CURSOR_INIT_SCRIPT)

        page = context.new_page()

        # ── SCENE 01 (00:00 – 00:06): Presentación de DataLens AI ──────────────
        print("[Scene 01] Opening DataLens AI in Dark Mode...")
        page.goto(APP_URL, wait_until="networkidle")
        page.mouse.move(960, 320, steps=15)
        expect(page.get_by_label("Consulta empresarial")).to_be_visible()
        page.wait_for_timeout(5200)

        # ── SCENE 02 (00:06 – 00:16): Consulta inteligente ─────────────────────
        print("[Scene 02] Typing correlation query and clicking Analizar...")
        query_field = page.get_by_label("Consulta empresarial")
        move_to_locator(page, query_field, steps=25)
        query_field.click()
        query_field.fill("")
        page.wait_for_timeout(350)
        query_field.type(DEMO_QUERY, delay=22)
        page.wait_for_timeout(1600)

        analyze_btn = page.get_by_role("button", name="Analizar", exact=True)
        move_to_locator(page, analyze_btn, steps=25)
        page.wait_for_timeout(400)
        analyze_btn.click()

        # ── SCENE 03 (00:16 – 00:27): Automatización multiagente ───────────────
        print("[Scene 03] Waiting for real Groq HMAS response and showing RuntimeConsole...")
        expect(page.get_by_text("7/7 pasos")).to_be_visible(timeout=45000)
        expect(page.get_by_role("table")).to_be_visible(timeout=45000)
        page.wait_for_timeout(1000)

        trace_tab_btn = page.locator("section[aria-label*='Consola'] button", has_text="Agent Trace").first
        move_to_locator(page, trace_tab_btn, steps=22)
        trace_tab_btn.click()
        page.wait_for_timeout(3600)

        telemetry_tab_btn = page.locator("section[aria-label*='Consola'] button", has_text="Telemetry").first
        move_to_locator(page, telemetry_tab_btn, steps=18)
        telemetry_tab_btn.click()
        page.wait_for_timeout(3600)

        collapse_btn = page.get_by_role("button", name="Colapsar consola interna")
        move_to_locator(page, collapse_btn, steps=18)
        collapse_btn.click()
        page.wait_for_timeout(900)

        # ── SCENE 04 (00:27 – 00:42): Dashboard generado dinámicamente ─────────
        print("[Scene 04] Showcasing Executive Summary, Pearson r & R², and Financial KPIs...")
        scroll_locator_into_main(page, "section[aria-label='Resumen ejecutivo']", offset=-24, duration_ms=1400)
        page.wait_for_timeout(2800)

        pearson_card = page.locator("section[aria-label='Indicadores clave de rendimiento'] > div").nth(3)
        if pearson_card.count() > 0:
            move_to_locator(page, pearson_card, steps=24)
        page.wait_for_timeout(4200)

        # Capture clean screenshot of correlation dashboard
        scroll_locator_into_main(page, "section[aria-label='Indicadores clave de rendimiento']", offset=-20, duration_ms=1100)
        page.wait_for_timeout(800)
        clean_screenshot(page, shot_dashboard)
        print(f"[Screenshot] Saved {shot_dashboard}")
        page.wait_for_timeout(2400)

        # ── SCENE 05 (00:42 – 01:08): Exploración interactiva ──────────────────
        print("[Scene 05] Exploring Scatter Plot tooltips, charts, table sorting, and insights...")
        scroll_locator_into_main(page, "svg[aria-label*='Dispersión']", offset=-90, duration_ms=1600)
        page.wait_for_timeout(1200)

        scatter_circles = page.locator("svg[aria-label*='Dispersión'] circle")
        circle_count = scatter_circles.count()
        if circle_count >= 3:
            for idx in (int(circle_count * 0.2), int(circle_count * 0.55), int(circle_count * 0.85)):
                pt = scatter_circles.nth(min(idx, circle_count - 1))
                move_to_locator(page, pt, steps=20)
                page.wait_for_timeout(1500)

        # Inspect breakdown table & sort toggle
        scroll_locator_into_main(page, "section[aria-label='Tabla de desglose analítico']", offset=-24, duration_ms=1600)
        page.wait_for_timeout(1800)

        sort_btn = page.get_by_role("button", name=re.compile(r"Ordenar de", re.I))
        if sort_btn.count() > 0:
            move_to_locator(page, sort_btn.first, steps=20)
            sort_btn.first.click()
            page.wait_for_timeout(2200)
            sort_btn.first.click()
            page.wait_for_timeout(1600)

        # Scroll down to Insights, Recommendation, and Methodological Limitations
        max_scroll = page.evaluate(
            "() => { const m = document.querySelector('main'); return m ? m.scrollHeight - m.clientHeight : 0; }"
        )
        smooth_scroll_main(page, float(max_scroll), duration_ms=1800)
        page.wait_for_timeout(5200)

        # ── SCENE 06 (01:08 – 01:19): Auditoría y observabilidad ───────────────
        print("[Scene 06] Opening RuntimeConsole Audit, Agent Trace, and Telemetry...")
        audit_link = page.get_by_role("button", name="Ver en consola")
        if audit_link.count() > 0:
            move_to_locator(page, audit_link.first, steps=22)
            audit_link.first.click()
        else:
            audit_tab = page.locator("section[aria-label*='Consola'] button", has_text="Audit").first
            move_to_locator(page, audit_tab, steps=22)
            audit_tab.click()
        page.wait_for_timeout(3800)

        move_to_locator(page, trace_tab_btn, steps=18)
        trace_tab_btn.click()
        page.wait_for_timeout(2400)
        clean_screenshot(page, shot_console)
        print(f"[Screenshot] Saved {shot_console}")

        move_to_locator(page, telemetry_tab_btn, steps=18)
        telemetry_tab_btn.click()
        page.wait_for_timeout(2600)

        # ── SCENE 07 (01:19 – 01:25): Cierre ───────────────────────────────────
        print("[Scene 07] Collapsing console and returning smoothly to top showcase...")
        collapse_btn = page.get_by_role("button", name="Colapsar consola interna")
        move_to_locator(page, collapse_btn, steps=18)
        collapse_btn.click()
        page.wait_for_timeout(500)

        scroll_locator_into_main(page, "section[aria-label='Resumen ejecutivo']", offset=-110, duration_ms=1800)
        page.mouse.move(1480, 220, steps=22)
        page.wait_for_timeout(4200)

        video = page.video
        assert video is not None
        context.close()
        raw_webm = Path(video.path())
        browser.close()

        # ── Transcode WebM -> 1920x1080 30fps H.264 MP4 ────────────────────────
        print(f"[FFmpeg] Transcoding {raw_webm.name} -> {mp4_path} (1920x1080, 30fps, H.264)...")
        subprocess.run(
            [
                ffmpeg_exe,
                "-y",
                "-i",
                str(raw_webm),
                "-vf",
                "scale=1920:1080:flags=lanczos,fps=30",
                "-c:v",
                "libx264",
                "-preset",
                "slow",
                "-crf",
                "20",
                "-pix_fmt",
                "yuv420p",
                "-movflags",
                "+faststart",
                "-an",
                str(mp4_path),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.PIPE,
        )

        # ── Generate Optimized README Preview GIF (~18-22s, 960px, palettegen) ──
        print(f"[FFmpeg] Generating optimized preview GIF -> {gif_path}...")
        palette_path = Path(temp_dir) / "palette.png"
        gif_filter_base = "setpts=0.25*PTS,fps=10,scale=960:-1:flags=lanczos"
        subprocess.run(
            [
                ffmpeg_exe,
                "-y",
                "-i",
                str(mp4_path),
                "-vf",
                f"{gif_filter_base},palettegen=max_colors=128:stats_mode=diff",
                str(palette_path),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.PIPE,
        )
        subprocess.run(
            [
                ffmpeg_exe,
                "-y",
                "-i",
                str(mp4_path),
                "-i",
                str(palette_path),
                "-lavfi",
                f"{gif_filter_base}[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle",
                str(gif_path),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.PIPE,
        )

    info = probe_media(ffmpeg_exe, mp4_path)
    dur_match = re.search(r"Duration:\s*(\d+:\d+:\d+\.\d+)", info)
    stream_match = re.search(r"Video:\s*([^\n]+)", info)
    print("====================================================")
    print("RECORDING COMPLETED SUCCESSFULLY")
    print(f"MP4: {mp4_path} ({mp4_path.stat().st_size / (1024*1024):.2f} MB)")
    print(f"MP4 Duration: {dur_match.group(1) if dur_match else 'unknown'}")
    print(f"MP4 Stream: {stream_match.group(1) if stream_match else 'unknown'}")
    print(f"GIF: {gif_path} ({gif_path.stat().st_size / (1024*1024):.2f} MB)")
    print(f"Screenshot 1: {shot_dashboard} ({shot_dashboard.stat().st_size / 1024:.1f} KB)")
    print(f"Screenshot 2: {shot_console} ({shot_console.stat().st_size / 1024:.1f} KB)")
    print("====================================================")
    return 0


if __name__ == "__main__":
    sys.exit(main())
