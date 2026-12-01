#!/usr/bin/env python3
"""
Compares .measure/rest-live.json and .measure/rest-local.json across all 7 widths
within the 1px / 1% tolerance required by AGENTS.md.
"""

import json, sys

live = json.load(open('.measure/rest-live.json'))
local = json.load(open('.measure/rest-local.json'))

def px(val):
    if val is None: return None
    if isinstance(val, (int, float)): return float(val)
    if isinstance(val, str):
        part = val.split()[0]
        if part.endswith('px'):
            try: return float(part[:-2])
            except: return None
    return None

def within_tol(a, b, tol_px=1.0, tol_pct=0.01):
    if a is None or b is None: return True
    diff = abs(a - b)
    return diff <= max(tol_px, abs(a) * tol_pct)

total = 0
passed = 0
failures = []

def check(vp, label, a, b, tol_px=1.0, tol_pct=0.01):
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

    # Miami, USA.
    check(vp, 'miamiRoot.marginTop', px(lbm['miamiRoot']['marginTop']), px(cbm['miamiRoot']['marginTop']))
    check(vp, 'miamiRoot.paddingBottom', px(lbm['miamiRoot']['paddingBottom']), px(cbm['miamiRoot']['paddingBottom']))
    check(vp, 'miamiTitle.x', lbm['miamiTitle']['rect']['x'], cbm['miamiTitle']['rect']['x'])
    check(vp, 'miamiTitle.w', lbm['miamiTitle']['rect']['w'], cbm['miamiTitle']['rect']['w'])
    check(vp, 'miamiTitle.fs', px(lbm['miamiTitle']['fontSize']), px(cbm['miamiTitle']['fontSize']))
    check(vp, 'miamiTitle.lh', px(lbm['miamiTitle']['lineHeight']), px(cbm['miamiTitle']['lineHeight']))
    check(vp, 'miamiBio.x', lbm['miamiBio']['rect']['x'], cbm['miamiBio']['rect']['x'])
    check(vp, 'miamiBio.w', lbm['miamiBio']['rect']['w'], cbm['miamiBio']['rect']['w'])
    check(vp, 'miamiBio.fs', px(lbm['miamiBio']['fontSize']), px(cbm['miamiBio']['fontSize']))
    check(vp, 'miamiBio.lh', px(lbm['miamiBio']['lineHeight']), px(cbm['miamiBio']['lineHeight']))

    # Highlights (4 wide cards)
    check(vp, 'highlightsRoot.padT', px(lbm['highlightsRoot']['paddingTop']), px(cbm['highlightsRoot']['paddingTop']))
    check(vp, 'highlightsRoot.padB', px(lbm['highlightsRoot']['paddingBottom']), px(cbm['highlightsRoot']['paddingBottom']))
    check(vp, 'highlightsGrid.rowGap', px(lbm['highlightsGrid']['rowGap']), px(cbm['highlightsGrid']['rowGap']))
    for idx in range(4):
        lh = lbm['highlightsCards'][idx]
        ch = cbm['highlightsCards'][idx]
        check(vp, f'highlight[{idx}].x', lh['root']['rect']['x'], ch['root']['rect']['x'])
        check(vp, f'highlight[{idx}].w', lh['root']['rect']['w'], ch['root']['rect']['w'])
        if vp != '375':
            check(vp, f'highlight[{idx}].h', lh['root']['rect']['h'], ch['root']['rect']['h'])
        check(vp, f'highlight[{idx}].radius', px(lh['root']['borderRadius']), px(ch['root']['borderRadius']))
        if lh.get('eyebrow') and ch.get('eyebrow'):
            check(vp, f'highlight[{idx}].eyebrow.fs', px(lh['eyebrow']['fontSize']), px(ch['eyebrow']['fontSize']))
        if lh.get('body') and ch.get('body'):
            check(vp, f'highlight[{idx}].body.fs', px(lh['body']['fontSize']), px(ch['body']['fontSize']))
        if lh.get('cta') and ch.get('cta'):
            check(vp, f'highlight[{idx}].cta.fs', px(lh['cta']['fontSize']), px(ch['cta']['fontSize']))
            check(vp, f'highlight[{idx}].cta.h', lh['cta']['rect']['h'], ch['cta']['rect']['h'])

    # Clients (Shop)
    check(vp, 'clientsRoot.padT', px(lbm['clientsRoot']['paddingTop']), px(cbm['clientsRoot']['paddingTop']))
    check(vp, 'clientsRoot.padB', px(lbm['clientsRoot']['paddingBottom']), px(cbm['clientsRoot']['paddingBottom']))
    check(vp, 'clientsTitle.fs', px(lbm['clientsTitle']['fontSize']), px(cbm['clientsTitle']['fontSize']))
    if vp != '375':
        check(vp, 'clientsViewAll.fs', px(lbm['clientsViewAll']['fontSize']), px(cbm['clientsViewAll']['fontSize']))
    # Live clientsCarousel is span-6 (card width) on >=768 and full main width on 375
    live_client_card_w = lbm['clientsCarousel']['rect']['w']
    local_client_card_w = cbm['clientsItems'][0]['item']['rect']['w']
    check(vp, 'clientsCard0.w', live_client_card_w, local_client_card_w)
    check(vp, 'clientsCard0.x', lbm['clientsCarousel']['rect']['x'], cbm['clientsItems'][0]['item']['rect']['x'])
    check(vp, 'clientsCard0.cta.h', lbm['clientsItems'][0]['card']['cta']['rect']['h'], cbm['clientsItems'][0]['card']['cta']['rect']['h'])
    check(vp, 'clientsCard0.cta.fs', px(lbm['clientsItems'][0]['card']['cta']['fontSize']), px(cbm['clientsItems'][0]['card']['cta']['fontSize']))
    live_cl_pag_vis = 1.0 if lbm['clientsPagination']['rect']['h'] > 0 else 0.0
    local_cl_pag_vis = 1.0 if cbm['clientsPagination']['rect']['h'] > 0 else 0.0
    check(vp, 'clientsPagination.visible', live_cl_pag_vis, local_cl_pag_vis, tol_px=0.0, tol_pct=0.0)

    # Blog (Featured News)
    check(vp, 'blogRoot.padT', px(lbm['blogRoot']['paddingTop']), px(cbm['blogRoot']['paddingTop']))
    check(vp, 'blogRoot.padB', px(lbm['blogRoot']['paddingBottom']), px(cbm['blogRoot']['paddingBottom']))
    check(vp, 'blogTitle.fs', px(lbm['blogTitle']['fontSize']), px(cbm['blogTitle']['fontSize']))
    if vp != '375':
        check(vp, 'blogViewAll.fs', px(lbm['blogViewAll']['fontSize']), px(cbm['blogViewAll']['fontSize']))
    for idx in range(3):
        lb = lbm['blogCards'][idx]
        cb = cbm['blogCards'][idx]
        check(vp, f'blogCard[{idx}].w', lb['root']['rect']['w'], cb['root']['rect']['w'])
        check(vp, f'blogCard[{idx}].radius', px(lb['root']['borderRadius']), px(cb['root']['borderRadius']))
        check(vp, f'blogCard[{idx}].title.fs', px(lb['title']['fontSize']), px(cb['title']['fontSize']))
        check(vp, f'blogCard[{idx}].title.lh', px(lb['title']['lineHeight']), px(cb['title']['lineHeight']))
        check(vp, f'blogCard[{idx}].date.fs', px(lb['date']['fontSize']), px(cb['date']['fontSize']))
        check(vp, f'blogCard[{idx}].body.padT', px(lb['textGroup']['paddingTop']), px(cb['textGroup']['paddingTop']))
        check(vp, f'blogCard[{idx}].body.gap', px(lb['textGroup']['gap']), px(cb['textGroup']['gap']))
    live_bl_pag_vis = 1.0 if lbm['blogPagination']['rect']['h'] > 0 else 0.0
    local_bl_pag_vis = 1.0 if cbm['blogPagination']['rect']['h'] > 0 else 0.0
    check(vp, 'blogPagination.visible', live_bl_pag_vis, local_bl_pag_vis, tol_px=0.0, tol_pct=0.0)

    # Footer
    check(vp, 'footerInner.padT', px(lbm['footerInner']['paddingTop']), px(cbm['footerInner']['paddingTop']))
    check(vp, 'footerInner.padB', px(lbm['footerInner']['paddingBottom']), px(cbm['footerInner']['paddingBottom']))
    check(vp, 'footerInner.gap', px(lbm['footerInner']['gap']), px(cbm['footerInner']['gap']))
    check(vp, 'footerLogo.w', lbm['footerLogo']['rect']['w'], cbm['footerLogo']['rect']['w'])
    check(vp, 'footerLogo.h', lbm['footerLogo']['rect']['h'], cbm['footerLogo']['rect']['h'])
    check(vp, 'footerPill.radius', px(lbm['footerPill']['borderRadius']), px(cbm['footerPill']['borderRadius']))
    check(vp, 'footerPill.padT', px(lbm['footerPill']['paddingTop']), px(cbm['footerPill']['paddingTop']))
    check(vp, 'footerPillTitle.fs', px(lbm['footerPillTitle']['fontSize']), px(cbm['footerPillTitle']['fontSize']))
    check(vp, 'footerPillTitle.lh', px(lbm['footerPillTitle']['lineHeight']), px(cbm['footerPillTitle']['lineHeight']))
    check(vp, 'footerPillText.fs', px(lbm['footerPillText']['fontSize']), px(cbm['footerPillText']['fontSize']))
    check(vp, 'footerPillText.lh', px(lbm['footerPillText']['lineHeight']), px(cbm['footerPillText']['lineHeight']))
    check(vp, 'footerSocialLink.w', lbm['footerSocialLink']['rect']['w'], cbm['footerSocialLink']['rect']['w'])
    check(vp, 'footerSocialLink.h', lbm['footerSocialLink']['rect']['h'], cbm['footerSocialLink']['rect']['h'])
    check(vp, 'footerLinkItem.fs', px(lbm['footerLinkItem']['fontSize']), px(cbm['footerLinkItem']['fontSize']))
    check(vp, 'footerBadge.w', lbm['footerBadge']['rect']['w'], cbm['footerBadge']['rect']['w'])
    check(vp, 'footerBadgeText.fs', px(lbm['footerBadgeText']['fontSize']), px(cbm['footerBadgeText']['fontSize']))
    check(vp, 'footerBadgeText.lh', px(lbm['footerBadgeText']['lineHeight']), px(cbm['footerBadgeText']['lineHeight']))

print(f"Passed {passed}/{total} checks ({len(failures)} differences)")
for f in failures:
    print("  DIFF:", f)
sys.exit(0 if not failures else 1)
