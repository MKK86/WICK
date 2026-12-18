"""Play the three Forge machines from the offline build using touch only.

WICK_ANDROID=1 VITE_FORGE=1 npm run build
python3 tools/test_machines_phone.py
"""
import json
import math
import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright


def exercise(page, width, height):
    session = page.context.new_cdp_session(page)
    scale = min(width / 1920, height / 1080)

    def xy(x, y):
        return width / 2 + scale * (x - 960), height / 2 + scale * (y - 540)

    def tap(x, y):
        page.touchscreen.tap(*xy(x, y))

    def drag(start, end):
        def event(name, points):
            session.send('Input.dispatchTouchEvent', dict(type='touch' + name, touchPoints=points))
        event('Start', [dict(x=start[0], y=start[1])])
        for i in range(1, 8):
            x, y = [a + (b - a) * i / 7 for a, b in zip(start, end)]
            event('Move', [dict(x=x, y=y)])
            page.wait_for_timeout(26)
        event('End', [])

    def control(label):
        return page.get_by_role('button', name=label, exact=True)

    def build(level):
        plan = level['solutions'][0]
        nodes = {a['id']: a for a in level['fixed'] + plan['parts'] if 'id' in a}
        for t in plan['taps']:
            if t.get('action') is None:
                obj = nodes[t['target']]
                tap(obj['x'], obj['y'])
        for part in plan['parts']:
            tool = page.locator('[data-part="' + part['part'] + '"]')
            if 'from' in part:
                tool.tap()
                for key in ('from', 'via', 'to'):
                    if key in part:
                        obj = nodes[part[key]]
                        tap(obj['x'], obj['y'] - obj.get('height', 0) / 2)
            else:
                r = tool.bounding_box()
                drag((r['x'] + r['width']/2, r['y'] + r['height']/2), xy(part['x'], part['y']))
        shot = next(t for t in plan['taps'] if t.get('action') in ('aim', 'fire'))
        o = nodes[shot['target']]
        angle = math.radians(shot['angle'])
        pull = shot['power'] * 240
        if shot['action'] == 'fire':
            control('Play').tap()
            page.locator('#clock', has_text='Sap rising').wait_for()
            page.wait_for_timeout(1000 * (shot['at_s'] - level['flood']['delay_s']))
        drag(xy(o['x'], o['y']),
             xy(o['x'] - pull * math.cos(angle), o['y'] + pull * math.sin(angle)))
        if shot['action'] == 'aim':
            control('Play').tap()

    for i, path in enumerate(sorted(Path('content/_forge/machines').glob('*.json'))):
        level = json.loads(path.read_text())
        if i:
            control('Menu').tap()
            control(level['title']).tap()
        page.locator('#title', has_text=level['title']).wait_for(state='attached')
        build(level)
        page.locator('dialog h2').wait_for(timeout=60000)
        result = page.locator('dialog').inner_text()
        print(level['title'], result, flush=True)
        assert 'All lights home' in result and '★★★' in result
        control('Retry').tap()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROME_PATH') or shutil.which('chromium'))
        w, h = 844, 390
        p = browser.new_page(viewport=dict(width=w, height=h), has_touch=True, is_mobile=True, offline=True)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.on('requestfailed', lambda req: errors.append(req.url) if req.failure != 'net::ERR_ABORTED' else None)
        p.goto(Path('dist/index.html').resolve().as_uri())
        p.wait_for_selector('#main canvas')
        exercise(p, w, h)
        assert not errors, errors
        browser.close()
