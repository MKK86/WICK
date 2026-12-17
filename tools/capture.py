"""Capture the same renderer, controls and content as play, paused at a specified tick."""
import json
import os
import shutil
import sys
from playwright.sync_api import sync_playwright

request = json.load(sys.stdin)
with sync_playwright() as pw:
    path = os.getenv("CHROME_PATH") or shutil.which("chromium") or shutil.which("google-chrome")
    browser = pw.chromium.launch(executable_path=path)
    page = browser.new_page(viewport={"width": 1280, "height": 720}, device_scale_factor=1.5, has_touch=True, is_mobile=True)
    page.on("pageerror", lambda e: print(e, file=sys.stderr))
    page.add_init_script("window.__wickShot=" + json.dumps(request))
    page.goto(sys.argv[1])
    page.wait_for_selector("body[data-captured] #main canvas")
    page.evaluate("document.fonts.ready")
    page.screenshot(path=sys.argv[2], animations="disabled")
    browser.close()
