"""Offline smoke test for the six Forge 0.7 briefs.

Build with VITE_RESCUES=1 WICK_ANDROID=1 npm run build first. Requires
Python Playwright and its Chromium, or CHROMIUM_PATH pointing at Chromium.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright


def exercise(browser, width, height):
    context = browser.new_context(
        viewport={"width": width, "height": height},
        has_touch=True, is_mobile=True, offline=True,
    )
    page = context.new_page()
    page.set_default_timeout(30000)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("requestfailed", lambda req: errors.append((req.url, req.failure)))
    page.goto(Path("dist/index.html").resolve().as_uri())
    page.locator("#main canvas").wait_for()
    session = context.new_cdp_session(page)

    def xy(x, y):
        return {
            "x": width / 2 + (x - 480) * min(width / 960, height / 540),
            "y": y * height / 540,
        }

    def drag(x, y, u, v):
        def event(kind, points):
            session.send("Input.dispatchTouchEvent", {
                "type": "touch" + kind, "touchPoints": points,
            })

        event("Start", [xy(x, y)])
        for k in range(1, 8):
            event("Move", [xy(x + (u - x) * k / 7, y + (v - y) * k / 7)])
        event("End", [])

    def tap(x, y):
        page.touchscreen.tap(**xy(x, y))

    def check(phase):
        page.locator(f'p[data-phase="{phase}"]').wait_for(state="attached")
        print(width, page.locator("h1").inner_text(), phase, page.locator("p").inner_text())

    play = page.locator("#play")
    page.locator("#help").tap()
    assert page.locator("#help").get_attribute("aria-pressed") == "true"
    page.locator("#help").tap()
    for i in range(6):
        # Try a plausible failure before solving. Retry must preserve the load
        # and valves. No private game state or simulation calls are used.
        if i == 1:
            tap(480, 409)
            page.locator("#undo").tap()
            tap(480, 409)
        elif i == 2:
            tap(480, 349)
            tap(783, 349)
        elif i == 3:
            drag(325, 167, 587, 365)
        elif i == 4:
            tap(279, 350)
            tap(655, 149)
        elif i == 5:
            drag(207, 326, 115, 350)
        if i != 5:
            play.tap()
        check("lost")
        if i != 5:
            play.tap()
        if i == 0:
            drag(315, 402, 331, 276)
            drag(590, 402, 556, 282)
        elif i == 1:
            drag(382, 409, 710, 254)
        elif i == 2:
            tap(178, 179)
        elif i == 3:
            drag(467, 167, 587, 365)
        elif i == 4:
            tap(655, 350)
        elif i == 5:
            drag(207, 326, 130, 407)
        if i != 5:
            play.tap()
        check("won")
        play.tap()

    page.locator("dialog").wait_for()
    assert page.locator("section button").count() == 6
    assert all("★" in s for s in page.locator("section button").all_text_contents())
    assert not errors, errors
    context.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        chromium = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        for size in [(640, 360), (844, 390)]:
            exercise(chromium, *size)
        chromium.close()
