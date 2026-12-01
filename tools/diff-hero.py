#!/usr/bin/env python3
"""
Diffs .measure/hero-live.json against .measure/hero-local.json across all viewports,
checking 1px / 1% tolerances for Navbar and Hero geometry and typography.
"""

import json
import sys

live_path = sys.argv[1] if len(sys.argv) > 1 else ".measure/hero-live.json"
local_path = sys.argv[2] if len(sys.argv) > 2 else ".measure/hero-local.json"

live = json.load(open(live_path))
local = json.load(open(local_path))


def find_all(node, pred, acc=None):
    if acc is None:
        acc = []
    if not node:
        return acc
    if pred(node):
        acc.append(node)
    for c in node.get("children") or []:
        find_all(c, pred, acc)
    return acc


def px(val):
    if isinstance(val, (int, float)):
        return float(val)
    if isinstance(val, str) and val.endswith("px"):
        return float(val[:-2])
    return None


def extract_live(d):
    tree = d["tree"]
    nav = find_all(tree, lambda n: n["tag"] == "nav")[0]
    monogram = [n for n in find_all(nav, lambda n: n["tag"] == "a") if n["rect"]["w"] > 0 and n["styles"]["opacity"] != "0"][0]
    menu_btn = [n for n in find_all(nav, lambda n: n["tag"] == "button") if n["rect"]["w"] > 0 and not n.get("text")][0]
    bars = find_all(nav, lambda n: "g0abma8" in (n.get("className") or ""))
    nav_pill = [n for n in find_all(nav, lambda n: n["tag"] == "button" and n.get("text") == "Buy Now")][0]

    hero = find_all(tree, lambda n: "_191jtbm0" in (n.get("className") or ""))[0]
    hero_inner = find_all(hero, lambda n: "_191jtbm1" in (n.get("className") or ""))[0]
    hero_flex = find_all(hero, lambda n: "_191jtbm2" in (n.get("className") or ""))[0]
    poster = find_all(hero, lambda n: "_191jtbm3" in (n.get("className") or ""))[0]
    bottom = find_all(hero, lambda n: "_191jtbmh" in (n.get("className") or ""))[0]
    vis_cta = [n for n in find_all(hero, lambda n: n["tag"] == "button") if n["rect"]["w"] > 0][0]
    vis_h4 = [n for n in find_all(hero, lambda n: n["tag"] == "h4") if n["rect"]["w"] > 0]
    vis_h5 = [n for n in find_all(hero, lambda n: n["tag"] == "h5") if n["rect"]["w"] > 0]

    return {
        "nav_h": nav["rect"]["h"],
        "nav_pad": px(nav["styles"]["padding"].split()[0]),
        "mono_w": monogram["rect"]["w"],
        "mono_h": monogram["rect"]["h"],
        "mono_x": monogram["rect"]["x"],
        "menu_w": menu_btn["rect"]["w"],
        "menu_h": menu_btn["rect"]["h"],
        "menu_right": d["viewport"]["width"] - menu_btn["rect"]["right"],
        "bar_w": bars[0]["rect"]["w"] if bars else None,
        "bar_h": bars[0]["rect"]["h"] if bars else None,
        "nav_pill_h": nav_pill["rect"]["h"],
        "nav_pill_fs": px(nav_pill["styles"]["fontSize"]),
        "hero_inner_w": hero_inner["rect"]["w"],
        "hero_gap": px(hero_flex["styles"]["gap"]),
        "poster_w": poster["rect"]["w"],
        "poster_h": poster["rect"]["h"],
        "poster_x": poster["rect"]["x"],
        "bottom_w": bottom["rect"]["w"],
        "cta_h": vis_cta["rect"]["h"],
        "cta_fs": px(vis_cta["styles"]["fontSize"]),
        "h4_fs": px(vis_h4[0]["styles"]["fontSize"]) if vis_h4 else None,
        "h5_fs": px(vis_h5[0]["styles"]["fontSize"]) if vis_h5 else None,
    }


def extract_local(d):
    tree = d["tree"]
    nav = find_all(tree, lambda n: n["tag"] == "nav")[0]
    monogram = find_all(nav, lambda n: "nav-monogram" in (n.get("className") or ""))[0]
    menu_btn = find_all(nav, lambda n: "nav-menu-btn" in (n.get("className") or ""))[0]
    bars = find_all(nav, lambda n: "nav-menu-bar" in (n.get("className") or ""))
    nav_pill = find_all(nav, lambda n: "nav-pill" == (n.get("className") or "").strip())[0]

    hero = find_all(tree, lambda n: "hero-section" in (n.get("className") or ""))[0]
    hero_inner = find_all(hero, lambda n: "hero-inner" in (n.get("className") or ""))[0]
    hero_flex = find_all(hero, lambda n: "hero-stack" in (n.get("className") or ""))[0]
    poster = find_all(hero, lambda n: "hero-poster" == (n.get("className") or "").strip())[0]
    bottom = find_all(hero, lambda n: "hero-bottom" == (n.get("className") or "").strip())[0]
    vis_cta = [n for n in find_all(hero, lambda n: "hero-cta" in (n.get("className") or "")) if n["rect"]["w"] > 0][0]
    vis_h4 = [n for n in find_all(hero, lambda n: "hero-tagline-line1" in (n.get("className") or "")) if n["rect"]["w"] > 0]
    vis_h5 = [n for n in find_all(hero, lambda n: "hero-tagline-line2" in (n.get("className") or "")) if n["rect"]["w"] > 0]

    return {
        "nav_h": nav["rect"]["h"],
        "nav_pad": px(nav["styles"]["padding"].split()[0]),
        "mono_w": monogram["rect"]["w"],
        "mono_h": monogram["rect"]["h"],
        "mono_x": monogram["rect"]["x"],
        "menu_w": menu_btn["rect"]["w"],
        "menu_h": menu_btn["rect"]["h"],
        "menu_right": d["viewport"]["width"] - menu_btn["rect"]["right"],
        "bar_w": bars[0]["rect"]["w"] if bars else None,
        "bar_h": bars[0]["rect"]["h"] if bars else None,
        "nav_pill_h": nav_pill["rect"]["h"],
        "nav_pill_fs": px(nav_pill["styles"]["fontSize"]),
        "hero_inner_w": hero_inner["rect"]["w"],
        "hero_gap": px(hero_flex["styles"]["gap"]),
        "poster_w": poster["rect"]["w"],
        "poster_h": poster["rect"]["h"],
        "poster_x": poster["rect"]["x"],
        "bottom_w": bottom["rect"]["w"],
        "cta_h": vis_cta["rect"]["h"],
        "cta_fs": px(vis_cta["styles"]["fontSize"]),
        "h4_fs": px(vis_h4[0]["styles"]["fontSize"]) if vis_h4 else None,
        "h5_fs": px(vis_h5[0]["styles"]["fontSize"]) if vis_h5 else None,
    }


total_checks = 0
failures = []

for vp in live:
    if vp not in local:
        continue
    a = extract_live(live[vp])
    b = extract_local(local[vp])
    vp_fails = []
    for k in a:
        va, vb = a[k], b[k]
        if va is None or vb is None:
            continue
        total_checks += 1
        diff = abs(va - vb)
        pct = (diff / va * 100) if va else 0
        if diff > 1.0 and pct > 1.0:
            vp_fails.append(f"  FAIL {k}: live={va:.2f} local={vb:.2f} (diff={diff:.2f}px / {pct:.2f}%)")
            failures.append((vp, k, va, vb, diff, pct))
    status = "PASS" if not vp_fails else f"DIFF ({len(vp_fails)})"
    print(f"[{vp}] {status}")
    for line in vp_fails:
        print(line)

print(f"\nSummary: {total_checks - len(failures)}/{total_checks} metrics within 1px / 1% across {len(local)} viewports.")
sys.exit(1 if failures else 0)
