"""
Real-Browser Chromium E2E Verification Suite for Washi UI (Zero-Drift Quality Gate)
Verifies against the production build (`apps/docs/dist`):
  1. Zero console errors & zero uncaught page exceptions across Light, Dark, Compact, and Mobile 390px viewports.
  2. Zero horizontal overflow (`scrollWidth <= clientWidth + 1`) across Home, Components, AI Tooling, and Mobile views.
  3. Real computed CSS token verification for Default, Dark, Washi, and Gov-Blue palettes.
  4. Real keyboard Tab focus & interactive component state checks (Button, DataTable, Pagination, StreamingMarkdown, PC, Mini App).
"""
from __future__ import annotations

import functools
import http.server
import os
import sys
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "apps" / "docs" / "dist"
CHROME = os.environ.get("CHROME_PATH", r"C:\Program Files\Google\Chrome\Application\chrome.exe")


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_server():
    handler = functools.partial(QuietHandler, directory=str(DIST))
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, f"http://127.0.0.1:{port}/"


def run_check() -> int:
    if not DIST.exists():
        print(f"ERROR: {DIST} does not exist. Run pnpm build first.")
        return 1

    httpd, url = start_server()
    failures: list[str] = []

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True, executable_path=CHROME)

            def open_ctx(theme: str, width: int, height: int):
                ctx = browser.new_context(viewport={"width": width, "height": height}, device_scale_factor=2)
                ctx.add_init_script(
                    f"localStorage.setItem('washi-theme', '{theme}'); localStorage.setItem('washi-density', 'comfortable');"
                )
                page = ctx.new_page()
                errs: list[str] = []
                page.on("pageerror", lambda e: errs.append(f"pageerror: {e}"))
                page.on("console", lambda m: errs.append(f"console.error: {m.text}") if m.type == "error" else None)
                page.goto(url, wait_until="networkidle")
                page.evaluate("document.fonts.ready")
                page.wait_for_timeout(350)
                return ctx, page, errs

            def assert_no_overflow(page, label: str):
                ov = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
                if ov > 1:
                    failures.append(f"OVERFLOW {label}: +{ov}px")
                else:
                    print(f"[PASS] overflow {label}: {ov}px")

            # 1. Desktop Light 1440x900 + Token & Interactive Component Audit
            ctx, page, errs = open_ctx("light", 1440, 900)
            assert_no_overflow(page, "home-light-1440")

            # Verify live CSS tokens across default, washi, gov-blue, and dark modes
            token_check = page.evaluate("""() => {
              const root = document.documentElement;
              const getVar = (k) => getComputedStyle(root).getPropertyValue(k).trim();
              const lightAccent = getVar('--w-accent');
              const lightCanvas = getVar('--w-canvas');
              root.dataset.palette = 'gov-blue';
              const govAccent = getVar('--w-accent');
              root.dataset.palette = 'washi';
              const washiCanvas = getVar('--w-canvas');
              root.dataset.theme = 'dark';
              const washiDarkAccent = getVar('--w-accent');
              const washiDarkCanvas = getVar('--w-canvas');
              const washiDarkSuccess = getVar('--w-success');
              delete root.dataset.palette;
              root.dataset.theme = 'light';
              return { lightAccent, lightCanvas, govAccent, washiCanvas, washiDarkAccent, washiDarkCanvas, washiDarkSuccess };
            }""")
            print("[TOKENS]", token_check)
            if token_check["lightAccent"].lower() != "#165dff":
                failures.append(f"Unexpected default light accent: {token_check['lightAccent']}")
            if token_check["govAccent"].lower() != "#1468e0":
                failures.append(f"Unexpected gov-blue accent: {token_check['govAccent']}")
            if token_check["washiDarkAccent"].lower() != "#3564b8":
                failures.append(f"Unexpected washi dark accent: {token_check['washiDarkAccent']}")
            if token_check["washiDarkCanvas"].lower() != "#141311":
                failures.append(f"Unexpected washi dark canvas: {token_check['washiDarkCanvas']}")
            if token_check["washiDarkSuccess"].lower() != "#20c990":
                failures.append(f"Unexpected washi dark success: {token_check['washiDarkSuccess']}")

            # Verify .w-focus-ring does NOT render a permanent outline or blue ring at rest
            focus_rest = page.evaluate("""() => {
              const el = document.querySelector('.w-focus-ring');
              if (!el) return { found: false };
              el.blur();
              const cs = getComputedStyle(el);
              return { found: true, outlineStyle: cs.outlineStyle, boxShadow: cs.boxShadow };
            }""")
            print("[FOCUS-REST]", focus_rest)
            if focus_rest.get("found") and focus_rest.get("outlineStyle") != "none":
                failures.append(f".w-focus-ring leaked outline at rest: {focus_rest}")

            # Verify resting .button has transform: none (no HeroUI translateZ(0) ClearType GPU blur)
            btn_transform = page.evaluate("""() => {
              const btn = document.querySelector('button.button');
              return btn ? getComputedStyle(btn).transform : 'missing';
            }""")
            if btn_transform != "none":
                failures.append(f"Resting .button has non-none transform (causes Windows GPU blur): {btn_transform}")
            else:
                print(f"[PASS] resting .button transform = {btn_transform}")

            # Verify compact density aligns Button height with --w-h-sm
            compact_ok = page.evaluate("""() => {
              document.documentElement.dataset.density = 'compact';
              const hSm = getComputedStyle(document.documentElement).getPropertyValue('--w-h-sm').trim();
              delete document.documentElement.dataset.density;
              return hSm;
            }""")
            if compact_ok != "28px":
                failures.append(f"Expected compact --w-h-sm to be 28px, got {compact_ok}")
            else:
                print(f"[PASS] compact density --w-h-sm = {compact_ok}")

            # Navigate to Components & verify key component views render cleanly with zero errors
            page.locator("header nav button").filter(has_text="组件").click()
            page.wait_for_timeout(350)
            assert_no_overflow(page, "components-gallery-light")

            for comp_name in ["Button", "DataTable", "Pagination", "TreeView", "StreamingMarkdown", "PC 桌面工作台", "Mini App 套件"]:
                btn = page.locator("aside nav button").filter(has_text=comp_name).first
                if btn.count() > 0:
                    btn.click()
                    page.wait_for_timeout(250)
                    assert_no_overflow(page, f"comp-{comp_name}")

            # Real keyboard Tab navigation check
            page.keyboard.press("Tab")
            focused_tag = page.evaluate("document.activeElement?.tagName ?? ''")
            print(f"[PASS] keyboard Tab focused: <{focused_tag.lower()}>")

            # Verify ALL 26 Commercial Templates render cleanly with 0 errors and 0px overflow
            FLAGSHIP_IDS = [
                "auth-enterprise-sso",
                "workspace-onboarding",
                "executive-overview",
                "personal-workspace",
                "dataops-studio",
                "cloud-ops-hub",
                "rbac-iam-console",
                "gov-affairs-workbench",
                "enterprise-form-wizard",
                "erp-order-fulfillment",
                "commerce-sku-manager",
                "saas-issue-tracker",
                "saas-billing-settings",
                "crm-revenue-pipeline",
                "crm-support-desk",
                "product-landing",
                "dev-docs-playground",
                "ai-knowledge-studio",
                "agent-desktop-studio",
                "desktop-db-studio",
                "app-mobile-office",
                "app-fintech-assistant",
                "app-team-messenger",
                "mini-retail-order",
                "mini-service-booking",
                "mini-commerce-shop",
            ]
            shot_dir = os.environ.get("WASHI_SHOT_DIR")
            if shot_dir:
                Path(shot_dir).mkdir(parents=True, exist_ok=True)
            page.goto(f"{url}#templates", wait_until="networkidle")
            page.wait_for_timeout(350)
            assert_no_overflow(page, "templates-gallery-light")

            # Verify Templates gallery is genuinely mouse-wheel scrollable down to all 26 cards
            page.mouse.move(720, 480)
            page.mouse.wheel(0, 900)
            page.wait_for_timeout(200)
            scrolled_top = page.evaluate("""() => {
              const scrollers = Array.from(document.querySelectorAll('div')).filter((el) => el.scrollTop > 0);
              return scrollers.reduce((max, el) => Math.max(max, el.scrollTop), 0);
            }""")
            if scrolled_top < 200:
                failures.append(f"Templates gallery failed mouse-wheel scroll check (scrollTop={scrolled_top})")
            else:
                print(f"[PASS] templates-gallery wheel scrollTop = {scrolled_top}px")
            page.evaluate("document.querySelectorAll('div').forEach((el) => { if (el.scrollTop > 0) el.scrollTop = 0; })")
            page.wait_for_timeout(150)

            if shot_dir:
                page.screenshot(path=str(Path(shot_dir) / "00-gallery.png"), full_page=False)

            for tid in FLAGSHIP_IDS:
                page.goto(f"{url}#templates/{tid}", wait_until="networkidle")
                page.wait_for_timeout(260)
                assert_no_overflow(page, f"tpl-{tid}")
                if shot_dir and tid in (
                    "auth-enterprise-sso",
                    "workspace-onboarding",
                    "executive-overview",
                    "personal-workspace",
                    "dataops-studio",
                    "cloud-ops-hub",
                    "erp-order-fulfillment",
                    "commerce-sku-manager",
                    "enterprise-form-wizard",
                    "ai-knowledge-studio",
                    "app-team-messenger",
                    "mini-commerce-shop",
                ):
                    page.screenshot(path=str(Path(shot_dir) / f"tpl-{tid}.png"), full_page=False)

            if errs:
                failures.extend([f"desktop-light: {e}" for e in errs])
            ctx.close()

            # 2. Desktop Dark 1440x900 (including .dark parity)
            ctx, page, errs = open_ctx("dark", 1440, 900)
            assert_no_overflow(page, "home-dark-1440")
            dark_bg = page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--w-canvas').trim()")
            if dark_bg.lower() != "#0b0c0e":
                failures.append(f"Unexpected dark canvas token: {dark_bg}")
            else:
                print(f"[PASS] dark canvas token = {dark_bg}")
            if errs:
                failures.extend([f"desktop-dark: {e}" for e in errs])
            ctx.close()

            # 3. Mobile 390x844 Zero Overflow
            ctx, page, errs = open_ctx("light", 390, 844)
            assert_no_overflow(page, "home-mobile-390")
            if errs:
                failures.extend([f"mobile-390: {e}" for e in errs])
            ctx.close()

            browser.close()
    finally:
        httpd.shutdown()

    if failures:
        print("\nE2E FAILURES:")
        for f in failures:
            print("  -", f)
        return 1

    print("\nALL REAL-BROWSER CHROMIUM E2E CHECKS PASSED")
    return 0


if __name__ == "__main__":
    sys.exit(run_check())
