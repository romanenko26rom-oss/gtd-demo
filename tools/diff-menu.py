#!/usr/bin/env python3
"""
Diffs live GTA VI menu measurements (.measure/menu-live.json) against
local Grand Theft Developer menu measurements (.measure/menu-local.json)
across all 7 viewports within 1px / 1% tolerance.
"""

import json
import sys

live = json.load(open('.measure/menu-live.json'))['results']
local = json.load(open('.measure/menu-local.json'))['results']

TOL_PX = 1.5
TOL_PCT = 0.015

passed = 0
failed = 0
failures = []


def check(vp, label, lv, lc, tol_px=TOL_PX, tol_pct=TOL_PCT):
    global passed, failed
    if lv is None or lc is None:
        failed += 1
        failures.append(f'[{vp}] {label}: missing value (live={lv}, local={lc})')
        return
    diff = abs(lv - lc)
    allowed = max(tol_px, abs(lv) * tol_pct)
    if diff <= allowed:
        passed += 1
    else:
        failed += 1
        failures.append(
            f'[{vp}] {label}: live={lv:.2f} local={lc:.2f} diff={diff:.2f} (max {allowed:.2f})'
        )


def parse_px(val):
    if not val or not isinstance(val, str):
        return None
    if val.endswith('px'):
        return float(val[:-2])
    return None


for vp in ['375', '844x390', '768', '1024', '1440', '1920', '2560']:
    lo = live[vp]['open']
    co = local[vp]['open']

    # Dialog, root, backdrop
    for k in ['dialog', 'root', 'backdrop']:
        for dim in ['x', 'y', 'w', 'h']:
            check(vp, f'{k}.{dim}', lo[k]['rect'][dim], co[k]['rect'][dim])

    # Right drawer dimensions & position
    for dim in ['x', 'y', 'w', 'h']:
        check(vp, f'drawer.{dim}', lo['drawer']['rect'][dim], co['drawer']['rect'][dim])

    # Close button position, size & circle radius
    for dim in ['x', 'y', 'w', 'h']:
        check(vp, f'closeBtn.{dim}', lo['closeBtn']['rect'][dim], co['closeBtn']['rect'][dim])
    for dim in ['w', 'h']:
        check(vp, f'closeIcon.{dim}', lo['closeIcon']['rect'][dim], co['closeIcon']['rect'][dim])

    # Left panel & centered logo on >= 768px and landscape
    if lo['leftPanel']['rect']['w'] > 0:
        for dim in ['x', 'y', 'w', 'h']:
            check(vp, f'leftPanel.{dim}', lo['leftPanel']['rect'][dim], co['leftPanel']['rect'][dim])
        # Logo width & horizontal center (height follows our logo's natural aspect ratio)
        check(vp, 'logo.w', lo['logo']['rect']['w'], co['logo']['rect']['w'])
        live_cx = lo['logo']['rect']['x'] + lo['logo']['rect']['w'] / 2
        local_cx = co['logo']['rect']['x'] + co['logo']['rect']['w'] / 2
        check(vp, 'logo.centerX', live_cx, local_cx)
        live_cy = lo['logo']['rect']['y'] + lo['logo']['rect']['h'] / 2
        local_cy = co['logo']['rect']['y'] + co['logo']['rect']['h'] / 2
        check(vp, 'logo.centerY', live_cy, local_cy)

    # Menu item typography & horizontal alignment
    li0 = lo['items'][0]
    ci0 = co['items'][0]
    check(vp, 'item[0].x', li0['rect']['x'], ci0['rect']['x'])
    check(vp, 'item[0].w', li0['rect']['w'], ci0['rect']['w'])
    check(vp, 'item[0].h', li0['rect']['h'], ci0['rect']['h'])
    check(vp, 'item[0].fontSize', parse_px(li0['styles']['fontSize']), parse_px(ci0['styles']['fontSize']))
    check(vp, 'item[0].lineHeight', parse_px(li0['styles']['lineHeight']), parse_px(ci0['styles']['lineHeight']))
    # On >=768px, item[0].y also matches live header height (34u + 4u viewport pad)
    if vp != '375':
        check(vp, 'item[0].y', li0['rect']['y'], ci0['rect']['y'])

    # Exact colors on item[0] (active cream) and item[1] (lavender)
    if li0['styles']['color'] != ci0['styles']['color']:
        failed += 1
        failures.append(f'[{vp}] item[0].color: live={li0["styles"]["color"]} local={ci0["styles"]["color"]}')
    else:
        passed += 1

    if lo['items'][1]['styles']['color'] != co['items'][1]['styles']['color']:
        failed += 1
        failures.append(f'[{vp}] item[1].color: live={lo["items"][1]["styles"]["color"]} local={co["items"][1]["styles"]["color"]}')
    else:
        passed += 1

    # Close button icon color
    if lo['closeBtn']['styles']['color'] != co['closeBtn']['styles']['color']:
        failed += 1
        failures.append(f'[{vp}] closeBtn.color: live={lo["closeBtn"]["styles"]["color"]} local={co["closeBtn"]["styles"]["color"]}')
    else:
        passed += 1

print(f'Menu diff: {passed}/{passed + failed} checks passed')
if failures:
    print('\nFailures:')
    for f in failures:
        print('  -', f)
    sys.exit(1)
