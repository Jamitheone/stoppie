# Stoppie (web)

Free one-thumb motorcycle stunt arcade. Hold (touch, mouse, Space or Up) for a wheelie, release for a stoppie. Stay in the zone, chain flips for a x1 to x5 streak, don't flip. Levels with three stars, surprise boxes with 12 looks (odds shown, nothing to buy), and an endless mode.

Plain HTML and JS, no build, no dependencies. Installable PWA (manifest + service worker), works offline.

**Play it now (no install):** https://jamitheone.github.io/stoppie/ — opens in any browser; "Add to Home Screen" to install it as an app.

    python3 -m http.server 8000   # open http://localhost:8000
    node test.js                  # engine rules
    node levels.test.mjs          # every level can be won
    python3 oracle.py             # headless 390x844 + 1280x800 check (needs playwright)

MIT, see LICENSE.
