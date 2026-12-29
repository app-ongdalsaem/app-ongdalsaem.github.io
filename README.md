# ongdalsaem website

https://app-ongdalsaem.github.io — English only for now (`/ko/` sends visitors to `/`). Plain HTML; `app-ui/` is built from the mobile app.

- `orb.js` — the hollow spring shaped out of water ("ongdal" = small and hollow): one WebGL2 shader, no libraries. Without WebGL2 the page shows `img/orb-960.webp`.
- `app-ui/` — the app's own pieces (weather sky and icons, meal card with the real recommendation code, fridge, water timer, calendar) and design tokens, run in the browser. Built, not edited: `cd ui && npm install && npm run build`, with the app's repository next to this one and its packages installed (or `APP=/path/to/app`). `ui/stubs/` replaces what only a phone has; `ui/samples.ts` and `ui/pool.ts` hold the sample content. No server is contacted and no location is asked for.
- When the app is out: in `index.html`, put its App Store address in `<a class="store">` and remove `hidden`.
- `site.js` — weather buttons, light / dark, the glass nav. `style.css` — everything else.
- The sunny spring is the symbol, the same as the app icon: white water, a drop over it, no leaf. `img/orb-128.png` (nav) and `img/share.png` (link preview) are the dish alone; `img/orb-64.png` (browser tab) and `img/orb-touch.png` (home screen) are the app icon.
- `app-ads.txt` — Google AdMob.
