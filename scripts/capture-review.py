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
SHOTS = ROOT / "docs" / "screenshots"
SHOTS.mkdir(parents=True, exist_ok=True)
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


def open_page(browser, url: str, theme: str, width: int, height: int):
    ctx = browser.new_context(viewport={"width": width, "height": height}, device_scale_factor=2)
    ctx.add_init_script(
        f"localStorage.setItem('washi-theme', '{theme}'); localStorage.setItem('washi-density', 'comfortable');"
    )
    page = ctx.new_page()
    errors: list[str] = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.goto(url, wait_until="networkidle")
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(500)
    return ctx, page, errors


def check_overflow(page, label: str) -> None:
    ov = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    if ov > 1:
        print(f"OVERFLOW {label}: +{ov}px")
    else:
        print(f"OK {label}: overflow={ov}px")


def main() -> int:
    httpd, url = start_server()
    all_errors: list[str] = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True, executable_path=CHROME)

            # 1. Showcase Home — Light (1440x900)
            ctx, page, errs = open_page(browser, url, "light", 1440, 900)
            all_errors.extend(errs)
            check_overflow(page, "showcase-light")
            page.screenshot(path=str(SHOTS / "showcase-light.png"))

            # 2. Component Gallery — Light
            page.locator("header nav button").filter(has_text="组件").click()
            page.wait_for_timeout(350)
            check_overflow(page, "components-gallery-light")
            page.screenshot(path=str(SHOTS / "components-gallery-light.png"))

            # 3. Button Detail + Newly Added Traditional & AI Components — Light
            page.locator("aside nav button").filter(has_text="Button").first.click()
            page.wait_for_timeout(300)
            check_overflow(page, "component-button-light")
            page.screenshot(path=str(SHOTS / "component-button-light.png"))

            page.locator("aside nav button").filter(has_text="StreamingMarkdown").first.click()
            page.wait_for_timeout(300)
            check_overflow(page, "component-ai-modern-light")
            page.screenshot(path=str(SHOTS / "component-ai-modern-light.png"))

            page.locator("aside nav button").filter(has_text="DatePicker").first.click()
            page.wait_for_timeout(300)
            check_overflow(page, "component-date-picker-light")
            page.screenshot(path=str(SHOTS / "component-date-picker-light.png"))

            for nav_txt, shot_file in [
                ("Tracker", "component-community-data-light.png"),
                ("Area, Bar, Line", "component-charts-suite-light.png"),
                ("WelcomePrompts", "component-ai-ecosystem-light.png"),
                ("PC 桌面工作台", "component-pc-workbench-light.png"),
                ("Mini App 套件", "component-mini-app-light.png"),
            ]:
                page.locator("aside nav button").filter(has_text=nav_txt).first.click()
                page.wait_for_timeout(600)
                check_overflow(page, shot_file.replace(".png", ""))
                page.screenshot(path=str(SHOTS / shot_file))

            # 4. Templates (49 cases) + representative new business & mobile templates — Light
            page.locator("header nav button").filter(has_text="模板").click()
            page.wait_for_timeout(600)
            check_overflow(page, "templates-light")
            page.screenshot(path=str(SHOTS / "templates-light.png"))

            for tpl_label, shot_name in [
                ("千帆智算云 · 企业云官网与定价", "template-cloud-portal-light.png"),
                ("Horizon CRM · 销售管道与客户台", "template-crm-light.png"),
                ("ShieldAuth · 多租户权限与安全中心", "template-rbac-light.png"),
                ("Dispatch Mail · 三栏企业邮箱客户端", "template-mail-light.png"),
                ("鲜序优选 · Mini App 零售点单闭环", "template-mini-retail-light.png"),
                ("Pulse Mobile · 移动审批与个人中心", "template-app-workspace-light.png"),
            ]:
                page.get_by_text(tpl_label).first.click()
                page.wait_for_timeout(450)
                check_overflow(page, shot_name.replace(".png", ""))
                page.screenshot(path=str(SHOTS / shot_name))
                page.locator("button").filter(has_text="返回").first.click()
                page.wait_for_timeout(300)
            ctx.close()

            # 5. Showcase Home — Dark (1440x900)
            ctx, page, errs = open_page(browser, url, "dark", 1440, 900)
            all_errors.extend(errs)
            check_overflow(page, "showcase-dark")
            page.screenshot(path=str(SHOTS / "showcase-dark.png"))
            ctx.close()

            # 6. Showcase Home — Mobile Light (390x844)
            ctx, page, errs = open_page(browser, url, "light", 390, 844)
            all_errors.extend(errs)
            check_overflow(page, "showcase-mobile")
            page.screenshot(path=str(SHOTS / "showcase-mobile.png"))
            ctx.close()

            browser.close()
    finally:
        httpd.shutdown()

    if all_errors:
        print("CONSOLE/PAGE ERRORS:", all_errors)
        return 1
    print("ALL CAPTURES OK")
    return 0


if __name__ == "__main__":
    sys.exit(main())
