#!/usr/bin/env python3
"""
ONERA — WhatsApp Business catalogue exporter.

Renders every stadium in onera-tickets/js/traced-stadiums.js through
onera-tickets/tools/catalogue-card.html and writes one square 1600x1600
branded PNG per stadium into <repo-root>/stadium-catalogue/.

Requires: a static server already serving the repo root on
http://localhost:3000, and Python playwright with Chromium installed.

    py onera-tickets/tools/export-catalogue.py
"""

import os
import re
import sys
import time
import unicodedata

from playwright.sync_api import sync_playwright

BASE = os.environ.get("ONERA_BASE", "http://localhost:3000")
CARD_URL = BASE + "/onera-tickets/tools/catalogue-card.html"

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT_DIR = os.path.join(REPO_ROOT, "stadium-catalogue")

CARD_W, CARD_H = 800, 800
SCALE = 2


def slugify(text):
    """ASCII slug: strip accents, lowercase, hyphen-separate."""
    if not text:
        return ""
    text = text.replace("&", " and ")
    text = unicodedata.normalize("NFKD", text)
    text = "".join(c for c in text if not unicodedata.combining(c))
    text = text.encode("ascii", "ignore").decode("ascii")
    text = re.sub(r"[^A-Za-z0-9]+", "-", text).strip("-").lower()
    return re.sub(r"-{2,}", "-", text)


def main():
    os.makedirs(OUT_DIR, exist_ok=True)

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(
            viewport={"width": CARD_W + 80, "height": CARD_H + 80},
            device_scale_factor=SCALE,
        )

        # ── enumerate keys straight from the live global ──────────────
        page.goto(CARD_URL, wait_until="load")
        page.wait_for_function("window.TRACED_STADIUMS !== undefined", timeout=60000)
        meta = page.evaluate(
            """() => Object.entries(window.TRACED_STADIUMS).map(
                 ([k, v]) => ({key: k, name: v.name, club: v.club,
                               blocks: (v.blocks || []).length,
                               ar: v.viewBox[0] / v.viewBox[1]})
               )"""
        )
        print("stadiums found: %d" % len(meta))

        used = {}
        results = []
        t0 = time.time()

        for i, m in enumerate(meta, 1):
            key = m["key"]
            page.goto(CARD_URL + "?key=" + key, wait_until="load")
            page.wait_for_function("window.__cardReady === true", timeout=60000)
            err = page.evaluate("window.__cardError")
            if err:
                print("  !! %-4s %s" % (key, err))
                results.append((key, None, 0, err))
                continue

            slug = "%s-%s" % (slugify(m["club"]), slugify(m["name"]))
            slug = slug.strip("-") or slugify(key)
            # collision guard (e.g. ROM/LAZ share name+club in source data)
            if slug in used:
                slug = "%s-%s" % (slug, slugify(key))
            used[slug] = key

            path = os.path.join(OUT_DIR, slug + ".png")
            page.locator("#card").screenshot(path=path)
            size = os.path.getsize(path)
            results.append((key, path, size, None))
            print(
                "  [%2d/%2d] %-4s AR %.3f  %3d blocks  %6.1f KB  %s.png"
                % (i, len(meta), key, m["ar"], m["blocks"], size / 1024.0, slug)
            )

        browser.close()

    ok = [r for r in results if r[1]]
    bad = [r for r in results if not r[1]]
    print("")
    print("exported %d/%d PNGs to %s" % (len(ok), len(results), OUT_DIR))
    if ok:
        big = max(ok, key=lambda r: r[2])
        print("largest: %s (%.2f MB)" % (os.path.basename(big[1]), big[2] / 1048576.0))
    if bad:
        print("FAILED: " + ", ".join(r[0] for r in bad))
    print("elapsed %.1fs" % (time.time() - t0))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
