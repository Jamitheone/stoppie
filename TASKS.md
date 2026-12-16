# Stoppie web tasks
- [x] Core screen: canvas game, hold/release (touch, mouse, Space/Up) wheelie to stoppie, balance meter, score, streak, crash, restart, best score in localStorage. Engine ported from GameModel.swift (`node test.js`).
- [x] PWA: manifest.webmanifest + cache service worker, installs and opens offline. `python3 oracle.py` prints 390x844 and 1280x800 PASS.
- [ ] Sound (tiny WebAudio blips on switch and crash), vibration on crash.
- [ ] Wheelie/stoppie flash feedback on streak bump, screen shake on crash.
- [ ] Safe-area insets and landscape layout pass (see vault/products/DEVICE_COMPAT.md).
- [ ] Localization (iOS app has Localizable.xcstrings).
- [ ] Host free on a static URL (held for Jameson, nothing deployed).
