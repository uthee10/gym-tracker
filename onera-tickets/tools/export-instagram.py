#!/usr/bin/env python3
"""
ONERA — Instagram highlight exporter.

Renders every highlight in onera-tickets/tools/ig-highlight.html twice —
once as a circular-crop-safe cover, once as a 9:16 intro slide — and writes
one 1080x1920 branded PNG per render into <repo-root>/instagram-assets/.

Requires: a static server already serving the repo root on
http://localhost:3000, and Python playwright with Chromium installed.

    python onera-tickets/tools/export-instagram.py
"""

import os
import sys
import time
import urllib.parse

from playwright.sync_api import sync_playwright

BASE = os.environ.get("ONERA_BASE", "http://localhost:3000")
PAGE_URL = BASE + "/onera-tickets/tools/ig-highlight.html"

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT_DIR = os.path.join(REPO_ROOT, "instagram-assets")

FRAME_W, FRAME_H = 540, 960
SCALE = 2
TYPES = ("cover", "slide")

# ── reusable quote-slide templates ────────────────────────────────────
# Onera is pre-launch: zero completed fixtures, therefore zero reviews.
# These two PNGs are EMPTY FRAMES, not testimonials. The "filled" one
# carries instructions to the operator, deliberately written so it can
# never be mistaken for a customer's words. Never seed this with an
# invented quote, name, rating or review count.
QUOTE_TEMPLATES = (
    ("template-quote-blank.png", None),
    (
        "template-quote-filled.png",
        {
            "quote": "Paste the customer's own words here. "
                     "Keep it verbatim — do not edit for polish.",
            "author": "[ CUSTOMER NAME ]",
            "fixture": "[ FIXTURE · STADIUM ]",
        },
    ),
)


def main():
    os.makedirs(OUT_DIR, exist_ok=True)

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(
            viewport={"width": FRAME_W + 60, "height": FRAME_H + 60},
            device_scale_factor=SCALE,
        )

        # ── enumerate keys straight from the live global ──────────────
        page.goto(PAGE_URL, wait_until="load")
        page.wait_for_function("window.__HIGHLIGHT_KEYS !== undefined", timeout=60000)
        keys = page.evaluate("window.__HIGHLIGHT_KEYS")
        print("highlights found: %d" % len(keys))

        results = []
        t0 = time.time()
        n = len(keys) * len(TYPES)
        i = 0

        for kind in TYPES:
            for key in keys:
                i += 1
                page.goto(
                    "%s?key=%s&type=%s" % (PAGE_URL, key, kind), wait_until="load"
                )
                page.wait_for_function("window.__cardReady === true", timeout=60000)
                err = page.evaluate("window.__cardError")
                if err:
                    print("  !! %-18s %s" % (key, err))
                    results.append((key, kind, None, 0, err))
                    continue

                name = "%s-%s.png" % (kind, key)
                path = os.path.join(OUT_DIR, name)
                page.locator("#frame").screenshot(path=path)
                size = os.path.getsize(path)
                results.append((key, kind, path, size, None))
                print(
                    "  [%2d/%2d] %-6s %-18s %6.1f KB  %s"
                    % (i, n, kind, key, size / 1024.0, name)
                )

        n += len(QUOTE_TEMPLATES)
        for name, params in QUOTE_TEMPLATES:
            i += 1
            qs = "type=quote"
            if params:
                qs += "&" + urllib.parse.urlencode(params, quote_via=urllib.parse.quote)
            page.goto("%s?%s" % (PAGE_URL, qs), wait_until="load")
            page.wait_for_function("window.__cardReady === true", timeout=60000)
            err = page.evaluate("window.__cardError")
            if err:
                print("  !! %-18s %s" % (name, err))
                results.append((name, "quote", None, 0, err))
                continue

            path = os.path.join(OUT_DIR, name)
            page.locator("#frame").screenshot(path=path)
            size = os.path.getsize(path)
            results.append((name, "quote", path, size, None))
            print(
                "  [%2d/%2d] %-6s %-18s %6.1f KB  %s"
                % (i, n, "quote", name.replace("template-quote-", ""),
                   size / 1024.0, name)
            )

        browser.close()

    ok = [r for r in results if r[2]]
    bad = [r for r in results if not r[2]]
    print("")
    print("exported %d/%d PNGs to %s" % (len(ok), len(results), OUT_DIR))
    if ok:
        big = max(ok, key=lambda r: r[3])
        print("largest: %s (%.1f KB)" % (os.path.basename(big[2]), big[3] / 1024.0))
    if bad:
        print("FAILED: " + ", ".join("%s/%s" % (r[1], r[0]) for r in bad))
    print("elapsed %.1fs" % (time.time() - t0))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
