# musiq — web demo

musiq is a music app for regional, local, upcoming and underrated Indian artists. This repo holds a clickable, phone-sized web demo of the Figma design, built for a jury presentation.

It is plain HTML, CSS and JavaScript: no build step and no framework. GSAP and the fonts are copied into the repo, so the site works offline once it has loaded.

## Run it locally

ES modules need a web server; opening `index.html` straight from disk won't work. From the repo folder, run either of these:

```bash
python -m http.server 8000      # then open http://localhost:8000
# or
npm run serve                   # then open http://127.0.0.1:4173
```

On a laptop the app shows inside a phone frame. On a phone it fills the screen.

## Demo walkthrough

1. **Home**: tap a song to open the player. Use ☰ to open the menu.
2. **Search → Explore Genres**: swipe the wheel, tap a genre or press **Spin**. The wheel always lands on R&B.
3. **R&B → Alternative R&B (Darzi)**: tap the big cover to play **Woh**. Share sends it to a friend, and the pencil opens the cover editor.
4. **Neelay → Dizlaw**: tap the artist's photo to flip into the bio. The chevron flips back.
5. **Menu → Regional → Gujarat**: tap a map pin to open an artist card.
6. **Menu → Communities**: press JOIN. **Menu → Design & more**: try the chips.

The sound button at the top mutes or unmutes the generated beat. The app remembers your choice.

## Tests

```bash
npm install
npx playwright install chromium   # first time only
npm test                          # unit tests (node --test) + end-to-end tests (Playwright)
```

Playwright starts its own local server on port 4173.

## Deploy to GitHub Pages

1. Push this repo to GitHub.
2. On GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, set the source to **Deploy from a branch**, then choose branch `main` and folder `/ (root)`. Save.
4. After a minute or so the site is live at `https://<your-username>.github.io/musiq/`.

All asset paths are relative, so the site works under the `/musiq/` sub-path. The `.nojekyll` file tells Pages to serve the files exactly as they are.

## Swapping images

Images live in `assets/img/` and are listed in `assets/img/manifest.json`. To use a better image, replace the file with one of the **same name** (keep it `.webp`). No code changes are needed.

Run `python tools/crop.py` only if you want to re-cut the images from the screenshots in `Screenshots/`. The crop boxes are in its `CROPS` table, and `python tools/crop.py --sheet` writes a contact sheet so you can check them. The script needs Pillow (`pip install pillow`).

## Project layout

```
index.html          app shell (phone frame, sound toggle, toast area)
css/                tokens.css, app.css and one file per screen
js/main.js          entry point: registers screens, intro, sound toggle
js/router.js        hash router with slide transitions
js/screens/         one module per screen (render / enter / leave)
js/components/      shared pieces: song row, drawer, share sheet, icons, vinyl
js/lib/             helpers: player state, beat engine, filters, motion, toast
js/vendor/          GSAP (vendored)
assets/             images, 3D icons (3dicons, CC0), fonts, Gujarat map
tests/              unit tests and Playwright end-to-end tests
tools/              dev scripts: local server, image cropping, map tracing
```

## Credits

- 3D icons: [3dicons](https://3dicons.co) (CC0)
- Fonts: Inter and Fraunces (SIL Open Font License), via Fontsource
- Animation: GSAP
