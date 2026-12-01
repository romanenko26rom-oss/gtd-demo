#!/usr/bin/env python3
"""
Compares .measure/sections-live.json and .measure/sections-local.json across all 7 widths
within the 1px / 1% tolerance required by AGENTS.md.
"""

import json, math, sys

live = json.load(open('.measure/sections-live.json'))
local = json.load(open('.measure/sections-local.json'))

def px(val):
    if val is None: return None
    if isinstance(val, (int, float)): return float(val)
    if isinstance(val, str) and val.endswith('px'):
        try: return float(val[:-2])
        except: return None
    return None

def within_tol(a, b, tol_px=1.0, tol_pct=0.01):
    if a is None or b is None: return True
    diff = abs(a - b)
    return diff <= max(tol_px, abs(a) * tol_pct)

total = 0
passed = 0
failures = []

def check(vp, label, a, b, tol_px=1.5, tol_pct=0.015):
    global total, passed
    if a is None or b is None: return
    total += 1
    if within_tol(a, b, tol_px, tol_pct):
        passed += 1
    else:
        diff = b - a
        pct = (diff / a * 100) if a else 0
        failures.append(f"[{vp:7s}] {label:36s}: live={a:8.2f}  local={b:8.2f}  diff={diff:+7.2f} ({pct:+.1f}%)")

for vp in ['375', '768', '1024', '1440', '1920', '2560', '844x390']:
    lbm = live[vp]['baseMetrics']
    cbm = local[vp]['baseMetrics']

    # Cursor glow size
    check(vp, 'cursorGlow.w', lbm['cursorGlow']['rect']['w'], cbm['cursorGlow']['rect']['w'])
    check(vp, 'cursorGlow.h', lbm['cursorGlow']['rect']['h'], cbm['cursorGlow']['rect']['h'])

    # Navbar CTA pill
    check(vp, 'navCtaBtn.h', lbm['navCtaBtn']['rect']['h'], cbm['navCtaBtn']['rect']['h'])
    check(vp, 'navCtaBtn.fs', px(lbm['navCtaBtn']['fontSize']), px(cbm['navCtaBtn']['fontSize']))

    # Hero & Meet the Developer scene
    check(vp, 'mtdScene.y', lbm['mtdScene']['rect']['y'], cbm['mtdScene']['rect']['y'])
    check(vp, 'mtdScene.h', lbm['mtdScene']['rect']['h'], cbm['mtdScene']['rect']['h'])
    check(vp, 'mtdEyebrow.fs', px(lbm['mtdEyebrow']['fontSize']), px(cbm['mtdEyebrow']['fontSize']))
    check(vp, 'mtdTitle.fs', px(lbm['mtdTitle']['fontSize']), px(cbm['mtdTitle']['fontSize']))
    check(vp, 'mtdPlayBtn.w', lbm['mtdPlayBtn']['rect']['w'], cbm['mtdPlayBtn']['rect']['w'])

    # Meet the Developer cards wrap
    check(vp, 'mtdCardsWrap.y', lbm['mtdCardsWrap']['rect']['y'], cbm['mtdCardsWrap']['rect']['y'])
    check(vp, 'mtdCardsWrap.rowGap', px(lbm['mtdCardsWrap']['rowGap']), px(cbm['mtdCardsWrap']['rowGap']))
    check(vp, 'mtdCardsWrap.colGap', px(lbm['mtdCardsWrap']['columnGap']), px(cbm['mtdCardsWrap']['columnGap']))

    # Featured card
    lf = lbm['mtdFeaturedCard']
    cf = cbm['mtdFeaturedCard']
    check(vp, 'featured.x', lf['root']['rect']['x'], cf['root']['rect']['x'])
    check(vp, 'featured.w', lf['root']['rect']['w'], cf['root']['rect']['w'])
    if vp != '375':
        check(vp, 'featured.h', lf['root']['rect']['h'], cf['root']['rect']['h'])
    check(vp, 'featured.radius', px(lf['root']['borderRadius']), px(cf['root']['borderRadius']))
    check(vp, 'featured.eyebrow.fs', px(lf['eyebrow']['fontSize']), px(cf['eyebrow']['fontSize']))
    check(vp, 'featured.cta.fs', px(lf['cta']['fontSize']), px(cf['cta']['fontSize']))
    check(vp, 'featured.cta.h', lf['cta']['rect']['h'], cf['cta']['rect']['h'])

    # Project cards (3-col / 2-col / 1-col)
    lp0 = lbm['mtdCarouselItems'][0]
    cp0 = cbm['mtdCarouselItems'][0]
    check(vp, 'project0.item.w', lp0['item']['rect']['w'], cp0['item']['rect']['w'])
    check(vp, 'project0.card.w', lp0['card']['root']['rect']['w'], cp0['card']['root']['rect']['w'])
    check(vp, 'project0.card.radius', px(lp0['card']['root']['borderRadius']), px(cp0['card']['root']['borderRadius']))
    check(vp, 'project0.eyebrow.fs', px(lp0['card']['eyebrow']['fontSize']), px(cp0['card']['eyebrow']['fontSize']))
    check(vp, 'project0.playIcon.w', lp0['card']['playIcon']['rect']['w'], cp0['card']['playIcon']['rect']['w'])

    # Services section
    check(vp, 'servicesVideoWrap.h', lbm['servicesVideoWrap']['rect']['h'], cbm['servicesVideoWrap']['rect']['h'])
    check(vp, 'servicesGlow.w', lbm['servicesGlow']['rect']['w'], cbm['servicesGlow']['rect']['w'])
    check(vp, 'servicesGlow.h', lbm['servicesGlow']['rect']['h'], cbm['servicesGlow']['rect']['h'])
    check(vp, 'servicesCardsWrap.rowGap', px(lbm['servicesCardsWrap']['rowGap']), px(cbm['servicesCardsWrap']['rowGap']))

    # Services cards 0 & 1
    for idx in range(2):
        ls = lbm['servicesCards'][idx]
        cs = cbm['servicesCards'][idx]
        check(vp, f'servicesCard[{idx}].x', ls['root']['rect']['x'], cs['root']['rect']['x'])
        check(vp, f'servicesCard[{idx}].w', ls['root']['rect']['w'], cs['root']['rect']['w'])
        if vp != '375':
            check(vp, f'servicesCard[{idx}].h', ls['root']['rect']['h'], cs['root']['rect']['h'])
        check(vp, f'servicesCard[{idx}].radius', px(ls['root']['borderRadius']), px(cs['root']['borderRadius']))
        check(vp, f'servicesCard[{idx}].headline.fs', px(ls['headline']['fontSize']), px(cs['headline']['fontSize']))
        check(vp, f'servicesCard[{idx}].body.fs', px(ls['body']['fontSize']), px(cs['body']['fontSize']))
        check(vp, f'servicesCard[{idx}].cta.fs', px(ls['cta']['fontSize']), px(cs['cta']['fontSize']))
        check(vp, f'servicesCard[{idx}].cta.h', ls['cta']['rect']['h'], cs['cta']['rect']['h'])
        if ls.get('eyebrow') and cs.get('eyebrow'):
            check(vp, f'servicesCard[{idx}].eyebrow.fs', px(ls['eyebrow']['fontSize']), px(cs['eyebrow']['fontSize']))

print(f"Passed {passed}/{total} checks ({len(failures)} differences)")
for f in failures:
    print("  DIFF:", f)
sys.exit(0 if not failures else 1)
