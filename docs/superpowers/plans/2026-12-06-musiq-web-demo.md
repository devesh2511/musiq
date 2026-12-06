# musiq Web Demo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a phone-sized, animated, clickable static web prototype of the student's musiq Figma design, deployable to GitHub Pages.

**Architecture:** A single `index.html` with an ES-module app. A tiny hash router mounts one screen at a time into a phone container; each screen is a module exporting `render(params)`. Pure logic (routing, queue/clock, wheel math, filtering) lives in DOM-free modules covered by `node --test`. Flows are covered by Playwright against `python -m http.server`. GSAP (vendored, global `gsap`) drives showpiece animations, and CSS handles everyday motion. A Web Audio engine generates the beat.

**Tech Stack:** HTML/CSS/vanilla JS (ES modules), GSAP 3 (vendored file), Web Audio API, Node 21 `node:test` (unit), `@playwright/test` (e2e, dev-only), Python 3.12 + Pillow (asset tooling only).

**Spec:** `docs/superpowers/specs/2026-12-06-musiq-web-demo-design.md`. Read it fully before any task; section numbers below (§6.10 etc.) refer to it.

## Global Constraints

- No build step. The site runs by opening the repo root on any static server. `package.json` is for dev tooling only; nothing under `node_modules/` is referenced at runtime.
- All runtime paths are relative (`assets/img/x.webp`, never `/assets/...`). All filenames under `assets/`, `css/` and `js/` are lowercase kebab-case with no spaces.
- GSAP is loaded via `<script src="js/vendor/gsap.min.js">` before the module entry. Never load from a CDN. No other runtime libraries.
- Fonts are self-hosted woff2 in `assets/fonts/`: Inter (400, 500, 600, 700) for UI and Fraunces (600, 700) for artist names and section headings.
- Colour tokens are exactly: `--bg #000000`, `--magenta #D600C7`, `--maroon #720000`, `--mint #5BFFB8`, `--surface-from #0D0D0D`, `--surface-to #262626`, `--header #1E1E1E`, `--text #FFFFFF`, `--text-dim #A0A0A0`.
- Pressed state: a tapped interactive element gets class `is-pressed` (mint background `#5BFFB8`, black text) for **180ms**, then its action runs.
- Layout, colours and content follow the screenshots. Polish (glow, depth, 3D icons, motion) may not move or recolour designed elements.
- Every non-Home screen has a top-left back control (spec §6 rule). The artist profile's is the mint square; all others are the thin white curved arrow.
- Undesigned destinations call `comingSoon(label)` and never navigate.
- `prefers-reduced-motion: reduce` replaces large motion (spins, flips, slides) with ≤200ms fades. Every GSAP timeline checks `REDUCED` from `js/lib/motion.js`.
- **Required skills:** before writing the CSS/visual work in Task 3, invoke `/ui-ux-pro-max:design` and `/frontend-design`. Before each screen task (4, 6–13), invoke `/frontend-design` and apply it within the "faithful + polish" boundary above.
- Icons: 3D icons come from the 3dicons MCP (CC0), downloaded into `assets/icons/`. Utility icons are inline SVG in `js/components/icons.js`.
- Commit after every task with a message ending in `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Deep links and refresh:** loading `index.html#player/neelay`, `#artist/dizlaw`, `#map/gujarat` etc. directly renders that screen. An unknown route or id (`#player/nope`, `#zzz`) lands on Home with no console error. Tests in Task 3 and Task 6.
2. **Double taps during the 180ms flash or a transition:** must not navigate twice or stack two screens. Test in Task 3 (`onTap` guard) and Task 4 (double-click a row → one player screen, one history entry).
3. **Browser back with an overlay open** (drawer, share sheet, filter tray): the overlay and its scrim close; no orphan scrim remains. Tests in Task 4 (drawer) and Task 7 (sheet).
4. **Muted or silent device:** with sound muted, pressing play still advances the time label and the lyrics. Toggling mute mid-play doesn't stop the visuals. Mute persists across reloads. Test in Task 5/6.
5. **Short viewports:** at 360×640 (small phone) and 1366×650 (projector laptop), the player's play button and the Communities JOIN button are fully inside the viewport without scrolling, and the phone frame scales to fit. Tests in Task 3 (frame) and Task 6 (player).

---

## File Structure

```
index.html                  shell: stage, phone, #app mount, overlay root, toast root, sound toggle
.nojekyll                   GitHub Pages: serve files as-is
package.json                dev-only: test scripts, devDeps
playwright.config.js        webServer = python http.server; projects mobile / desktop / small
.gitignore                  node_modules, test-results, playwright-report
css/tokens.css              colour/type/spacing/easing variables, @font-face
css/app.css                 stage + phone frame, screen container, transitions, shared components (row, toast, sheet, back button, chips)
css/screens/<name>.css      one per screen: home, drawer, communities, regional, map, artist-card, search, genre, playlist, player, share, artist, design, editor, intro
js/main.js                  boot: register screens, frame scaling, sound toggle, intro, start router
js/router.js                parseHash, registerScreen, start, go, back, transitions
js/data.js                  all demo data + getSong
js/lib/dom.js               h(), onTap(), qs()
js/lib/toast.js             toast(), comingSoon()
js/lib/motion.js            REDUCED flag, shared eases/durations
js/lib/filter.js            filterByQuery, filterByCategory (pure)
js/lib/wheel-math.js        slice/rotation math (pure)
js/lib/player-state.js      queue + clock + lyric index + formatTime (pure, injectable clock)
js/lib/audio.js             BeatEngine (Web Audio), mute persistence
js/lib/now-playing.js       singleton wiring player-state ↔ audio ↔ UI subscribers
js/components/icons.js      inline SVG strings
js/components/song-row.js   songRow()
js/components/back-button.js backButton()
js/components/share-sheet.js openShareSheet()
js/components/drawer.js     openDrawer()
js/vendor/gsap.min.js       vendored copy
js/screens/<name>.js        home, communities, regional, map, artist-card, search, genre, playlist, player, artist, design, editor
assets/img/*.webp + manifest.json   crops (manifest: {"file.webp":[w,h]})
assets/icons/*.webp         3dicons downloads
assets/map/gujarat.svg + gujarat-pins.json  traced silhouette + pin coordinates
assets/fonts/*.woff2
tools/crop.py               reproducible crops + manifest
tools/trace_map.py          trace Gujarat silhouette from screenshot → SVG
tools/vendor.mjs            copy gsap + font files from node_modules
tools/fetch-icons.sh        download 3dicons webp files
tests/unit/*.test.mjs       node --test
tests/e2e/*.spec.js         Playwright
README.md                   run locally, test, deploy to Pages, swap images
```

**Screen contract (all `js/screens/*.js`):**
```js
export const name = 'player';                 // route name
export function render(params) { /* → HTMLElement: <section class="screen" data-screen="player"> */ }
export function enter(el) {}                  // optional: run entry animation, return Promise|void
export function leave(el) {}                  // optional: cleanup (stop timers, kill timelines)
```

---

### Task 1: Scaffold, tooling, vendored libraries

**Files:**
- Create: `package.json`, `.gitignore`, `.nojekyll`, `playwright.config.js`, `tools/vendor.mjs`, `index.html`, `js/main.js` (stub), `css/tokens.css` (font-faces only for now), `tests/e2e/smoke.spec.js`, `tests/unit/sanity.test.mjs`

**Interfaces:**
- Produces: `npm run test:unit` → `node --test tests/unit/`; `npm run test:e2e` → `playwright test`; `npm test` runs both. `index.html` contains `#stage > #phone > #app`, `#overlay-root`, `#toast-root`, `button#sound-toggle`. `window.gsap` is defined at runtime.

- [ ] **Step 1:** `npm init -y`, then `npm i -D @playwright/test gsap @fontsource/inter @fontsource/fraunces` and `npx playwright install chromium`. Add scripts as above. `.gitignore`: `node_modules/`, `test-results/`, `playwright-report/`.
- [ ] **Step 2:** Write `playwright.config.js`: `webServer: { command: 'python -m http.server 4173', port: 4173, reuseExistingServer: true }`, `baseURL: 'http://localhost:4173'`, and three projects:
  - `mobile`: viewport 412×917, `isMobile: true`, `hasTouch: true`, `reducedMotion: 'reduce'`
  - `desktop`: 1280×800, `reducedMotion: 'reduce'`
  - `motion`: 412×917, `hasTouch: true`, `reducedMotion: 'no-preference'`, `testMatch: /motion\.spec/`
  
  The default specs run in `mobile`; specs whose name contains `desktop` or `viewport` also run in `desktop`.
- [ ] **Step 3: Write failing smoke test** `tests/e2e/smoke.spec.js`:
```js
test('boots with no console errors', async ({ page }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/');
  await expect(page).toHaveTitle('musiq');
  await expect(page.locator('#app')).toBeAttached();
  expect(await page.evaluate(() => typeof window.gsap)).toBe('object');
  expect(errors).toEqual([]);
});
```
- [ ] **Step 4:** Run `npx playwright test smoke`. Expected: FAIL (no index.html).
- [ ] **Step 5:** Write `tools/vendor.mjs`, which copies `node_modules/gsap/dist/gsap.min.js` → `js/vendor/gsap.min.js` and the latin woff2 files for Inter 400/500/600/700 and Fraunces 600/700 from `node_modules/@fontsource/*/files/` → `assets/fonts/` (lowercase names). Run it. Write `index.html` (title `musiq`, `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`, `theme-color #000000`, links to `css/tokens.css` and `css/app.css`, gsap script, `<script type="module" src="js/main.js">`), the `@font-face` rules in `css/tokens.css`, an empty `css/app.css` and a stub `js/main.js`. Add `.nojekyll`. Add `tests/unit/sanity.test.mjs` asserting `js/vendor/gsap.min.js` and 6 woff2 files exist.
- [ ] **Step 6:** Run `npm test`. Expected: unit PASS, smoke PASS.
- [ ] **Step 7:** Commit `chore: scaffold static site, tooling, vendored gsap and fonts`.

---

### Task 2: Assets and demo data

**Files:**
- Create: `tools/crop.py`, `tools/trace_map.py`, `tools/fetch-icons.sh`, `assets/img/*`, `assets/img/manifest.json`, `assets/map/gujarat.svg`, `assets/map/gujarat-pins.json`, `assets/icons/*.webp`, `js/data.js`, `tests/unit/data.test.mjs`

**Interfaces:**
- Produces (`js/data.js`, named exports):
  - `SONGS: Array<{ id, title, artist, artistId: 'dizlaw'|'darzi'|null, duration: number /*sec*/, cover: string, coverQuality: 'large'|'thumb' }>`
  - `getSong(id) → song | undefined`
  - `HOME_TOP: string[]` = `['maushi','vaastara','shor','kaala-teeka','8peti','rukawat','ishq']`
  - `LYRICS: string[]` = `["Woh, dheemi dheemi si hai woh","Khoyi hui si","Woh raaton mein","Khayalon mein","Aati hai woh","Pighal gaye hum jo"]`
  - `GENRES: string[]` = `['Hip/Hop','R&B','POP','Rock','Classical','Jazz','EDM','Fusion']` (clockwise from the pointer; index 0 starts at 12 o'clock)
  - `RNB_SECTIONS: Array<{ title, playlists: string[] }>` for `Alternative R&B`, `Contemporary R&B`, `R&B Underground`
  - `PLAYLISTS: Record<id, { id, title, caption, cover, headerSong?: 'woh', tracks: string[] }>`. Every playlist's `tracks` = `['neelay','shor','rukawat','ishq']`. Playlist `alt-rnb-darzi` has title `Alternative R&B`, caption `Darzi, Dizlaw, Gunda, Kaif & more`, `headerSong: 'woh'`.
  - `ARTISTS`: `dizlaw: { name:'DIZLAW', listeners:'112.9k monthly listeners', photo, songs:['dilbar','neelay','jahapana','kaala-teeka'], newRelease:'neelay', bio /* verbatim §6.12 */, city:'NAVI MUMBAI' }`; `bhandrankar: { name:'BHANDRANKAR', tagline:'Independent rapper-producer hailing from Vadodara, Gujarat', photo }`
  - `CONTACTS: Array<{ id, name, avatar }>`: Soham Mehta, Alia D'souza, Rohan Pandey, Dhawal Shetty, Sanjana Singh
  - `STATES` = `['Tamil Nadu','Maharashtra','Rajasthan','Himachal Pradesh','Gujarat']`
  - `DESIGN_ITEMS: Array<{ name, category: 'Merch'|'Album Art'|'Poster', thumb: string|null }>` (7 items per §6.13; only Noor and Rehan Sol have thumbs)
  - `COMMUNITY_CARDS: Array<{ title, body, icon }>` (4 items, copy verbatim from `Android Compact - 15.png`)

**Song table** (title, artist, duration, artistId):

| id | title | artist | duration | artistId |
|---|---|---|---|---|
| woh | Woh | Darzi | 5:02 | darzi |
| neelay | Neelay | Dizlaw | 2:49 | dizlaw |
| maushi | Maushi | Sneha Khanwalkar, Rada | 3:14 | null |
| vaastara | Vaastara | Rare, VIZEN | 2:04 | null |
| shor | Shor | Karigar | 5:02 | null |
| kaala-teeka | Kaala Teeka | Dizlaw | 2:51 | dizlaw |
| 8peti | 8PETI | DON YG, 70YU3K | 2:20 | null |
| rukawat | Rukawat | AFKAP | 2:57 | null |
| ishq | Ishq | Don Bhatta | 3:33 | null |
| dilbar | Dilbar | Dizlaw | 3:14 | dizlaw |
| jahapana | Jahapana | Dizlaw | 2:29 | dizlaw |

**Crop table** (source in `Screenshots/`, box = left, top, right, bottom in px; approximate, so **verify every output visually with the Read tool and adjust**, trimming any UI chrome or rounded-corner background):

| output | source | box |
|---|---|---|
| cover-woh.webp | Android Compact - 1.png | 13,163,398,548 |
| cover-neelay.webp | Artist discovery-4.png | 54,119,356,420 |
| artist-dizlaw.webp | Artist discovery-5.png | 80,55,331,305 |
| artist-bhandrankar.webp | Android Compact - 9.png | 89,276,324,511 |
| banner-guitar.webp | Homapage.png | 14,183,398,384 (whole banner incl. magenta; text is re-set in HTML, so crop the art region without the text if feasible) |
| thumb-maushi / vaastara / shor / kaala-teeka / 8peti | Homapage.png | x 9–64; rows at y≈459, 531, 603, 675, 747 (55px squares) |
| thumb-rukawat / ishq | Search-3.png | x 10–63; y≈543, 615 |
| thumb-dilbar / jahapana | Artist discovery-5.png | x 12–64; y≈480, 624 |
| pl-aarya.webp | Search-4.png | 22,122,246,346 |
| pl-bizzare.webp | Search-4.png | 19,462,248,691 |
| pl-beach.webp, pl-underground-1/2.webp | Search-4.png | largest clean square from each cut-off card (they are partial; record the size) |
| avatar-soham / alia / rohan / dhawal / sanjana | Artist discovery-1.png | x 25–77; y≈393, 471, 549, 627, 705 |
| design-noor / design-rehan | Search-6.png | x 14–69; y≈615, 693 |

`coverQuality` is `'large'` when the cover's manifest width ≥ 200, else `'thumb'`. `woh` → cover-woh, `neelay` → cover-neelay, and the other songs use their thumbs. The vinyl record is **not** cropped; it's drawn in SVG (Task 10).

- [ ] **Step 1: Write failing test** `tests/unit/data.test.mjs`, which imports `js/data.js` and `assets/img/manifest.json`:
```js
test('every referenced image exists in manifest, lowercase, no spaces', ...)   // collect all cover/photo/avatar/thumb paths
test('coverQuality matches manifest width (large ⇔ w >= 200)', ...)
test('HOME_TOP, playlist tracks, artist songs all resolve via getSong', ...)
test('alt-rnb-darzi headerSong is woh and its cover is the woh cover', ...)
test('GENRES has 8 entries and index 1 is R&B', ...)
test('song ids are unique; durations are positive integers', ...)
```
- [ ] **Step 2:** Run `npm run test:unit`. Expected: FAIL (module not found).
- [ ] **Step 3:** Write `tools/crop.py`, which reads a CROPS table, crops, saves webp at quality 90 (no upscaling) and writes `manifest.json`. Run it, view each output, and fix the boxes until it's clean.
- [ ] **Step 4:** Write `tools/trace_map.py`, which masks pixels near `#D600C7` in `Android Compact - 8.png`, extracts the outer contour (use `skimage.measure.find_contours`; `pip install scikit-image` if missing), simplifies it (Douglas-Peucker, tolerance ≈0.8px) and writes `assets/map/gujarat.svg` with `viewBox` cropped to the shape and `fill="#D600C7"`. Also write `gujarat-pins.json`, which holds the 10 pin tip positions as **percentages of the viewBox**. Pins are the white markers in the screenshot; detect them as white blobs. The left-centre pin at screenshot ≈(100,420) gets `"featured": true`. View the SVG, rendered via a quick browser or PIL check, against the screenshot.
- [ ] **Step 5:** Write `tools/fetch-icons.sh`, which curls the 400px `dynamic/color` webp (fall back to `front/color` if an angle is missing; check via `mcp__3dicons__get_icon`) for `b81ead-headphone`, `4e7918-thumb-up`, `49654f-trophy`, `0ef25b-calender`, `1858b9-map-pin` and `331e9c-music` into `assets/icons/<name>.webp` (headphone, thumb-up, trophy, calendar, map-pin, music). Run it. Verify the files are non-empty webp.
- [ ] **Step 6:** Write `js/data.js` per the Interfaces and tables.
- [ ] **Step 7:** Run `npm run test:unit`. Expected: PASS.
- [ ] **Step 8:** Commit `feat: crop design assets, trace Gujarat map, fetch 3D icons, add demo data`.

---

### Task 3: Design system, app shell, router, shared components

**Before starting:** invoke `/ui-ux-pro-max:design` and `/frontend-design`.

**Files:**
- Create: `js/router.js`, `js/lib/dom.js`, `js/lib/toast.js`, `js/lib/motion.js`, `js/components/icons.js`, `js/components/back-button.js`, `css/app.css` (fill), `css/tokens.css` (extend), `tests/unit/router.test.mjs`, `tests/e2e/shell.spec.js`, `tests/e2e/viewport.spec.js`
- Modify: `js/main.js`, `index.html`

**Interfaces:**
- Produces:
  - `router.js`: `parseHash(hash: string) → { name: string, params: string[] }` (`''`, `'#'`, `'#/'` → `{name:'home', params:[]}`; `'#player/woh'` → `{name:'player', params:['woh']}`), `registerScreen(module)`, `start()`, `go(path: string)` (e.g. `go('player/woh')`), `back()` (history.back when an in-app entry exists, else `go('home')`), `onRouteChange(fn)`. Unknown names, and any screen whose `render` returns `null` (a bad id), → `location.replace('#home')`. While a transition runs, further `go()` calls are ignored. Screens transition with a 280ms slide/fade (forward slides from the right, back from the left) and an instant fade when `REDUCED`.
  - `dom.js`: `h(tag: string, attrs?: object, ...children) → HTMLElement` (attrs support `class`, `dataset`, `on<Event>`, `aria-*`, `style`; children may be strings, nodes, arrays or null); `onTap(el, handler, { flash = true } = {})`, which applies the `is-pressed` class for 180ms then calls the handler once and ignores taps while pending; `qs(sel, root=document)`.
  - `toast.js`: `toast(message: string, { ms = 2000 } = {})` renders `.toast` in `#toast-root` (one at a time; a new one replaces the old); `comingSoon(label: string)` → `toast(\`${label} is coming soon\`)`.
  - `motion.js`: `REDUCED: boolean` (matchMedia), `EASE = { out: 'power3.out', spring: 'back.out(1.6)', inOut: 'power2.inOut' }`, `DUR = { fast: .18, base: .28, slow: .6 }`.
  - `back-button.js`: `backButton({ variant = 'arrow' | 'mint' | 'chevron', onBack = back } = {}) → HTMLButtonElement.back-btn` with `aria-label="Back"`.
  - `icons.js`: named exports of SVG strings: `back, share, play, pause, prev, next, plus, check, menu, search, home, chat, profile, pencil, filters, text, folderPlus, layout, chevronDown, sound, soundOff`.
  - CSS classes for later tasks: `.screen`, `.topbar`, `.row-card` (dark left→right gradient card, radius 10px), `.chip`, `.btn-outline`, `.btn-mint`, `.sheet`, `.scrim`, `.serif-name` (Fraunces, uppercase, underlined), `.is-pressed`.
  - Stage behaviour: at viewport width < 600, `#phone` fills `100vw × 100dvh`. At ≥ 600, `#phone` is 412×880 with a rounded device bezel, centred on a black stage with a soft magenta ambient glow and a small "musiq" wordmark, and scaled by `min(1, (innerHeight - 48) / 880)` (set as `--phone-scale` in JS on resize). Fixed-position UI inside the phone uses the phone as its containing block.
  - `#sound-toggle` sits top-right inside the phone, always on top. Wiring comes in Task 5.

- [ ] **Step 1: Write failing unit tests** `tests/unit/router.test.mjs` for `parseHash` with the cases above plus `'#playlist/alt-rnb-darzi'` and `'#map/gujarat'`. `router.js` must import nothing DOM-only at module top level so that Node can import it.
- [ ] **Step 2: Write failing e2e** `tests/e2e/shell.spec.js`:
  - `unknown route → home`: `goto('/#zzz')`, expect URL hash `#home` and `[data-screen="home"]` visible (temporarily registers a placeholder home screen; Task 4 replaces it).
  - `toast replaces and auto-dismisses`: call `comingSoon` via a page-exposed test hook `window.__musiq.comingSoon('Settings')`; expect `.toast` text `Settings is coming soon`, hidden after 2.5s.
  - `onTap ignores second tap while pending`: on a test element, double-click → handler count 1.
  
  `tests/e2e/viewport.spec.js` (runs in mobile + desktop):
  - mobile: `#phone` box equals the viewport size.
  - desktop: `#phone` box ≤ viewport height and centred (|left − right margin| < 4px).
  - at 1366×650: phone fully visible.
  - at 360×640: phone fills the viewport.
- [ ] **Step 3:** Run them. Expected: FAIL.
- [ ] **Step 4:** Implement the files per Interfaces. Expose `window.__musiq = { go, comingSoon, toast }` (used by tests; harmless in prod).
- [ ] **Step 5:** Run `npm test`. Expected: PASS.
- [ ] **Step 6:** Take Playwright screenshots of the empty shell at mobile and desktop, view them, and check the frame, glow and wordmark.
- [ ] **Step 7:** Commit `feat: design tokens, phone stage, hash router, tap/toast/back components`.

---

### Task 4: Home screen, song row, side drawer

**Before starting:** invoke `/frontend-design`.

**Files:**
- Create: `js/screens/home.js`, `js/components/song-row.js`, `js/components/drawer.js`, `css/screens/home.css`, `css/screens/drawer.css`, `tests/e2e/home.spec.js`
- Modify: `js/main.js` (register home, remove placeholder)

**Interfaces:**
- Consumes: `h`, `onTap`, `go`, `comingSoon`, `toast`, `icons`, `HOME_TOP`, `getSong`.
- Produces:
  - `songRow(song, { queue: string[] }) → li.song-row[data-song-id]` containing cover `img`, `.song-title`, `.song-artist`, `.song-duration` (`m:ss`), and `button.add-btn[aria-pressed]`. A row tap calls `setQueue(queue, queue.indexOf(song.id))`, then `go('player/'+id)`. (`setQueue` comes from Task 5; until then, import from `js/lib/now-playing.js` as a no-op stub that Task 5 replaces with the same signature.) The add button toggles `aria-pressed`, morphs plus→check, and toasts `Added to your library` / `Removed from your library`. It must not trigger the row tap. While a song is playing, its row shows `.eq` animated bars (subscribe via `onNowPlaying`, Task 5 stub).
  - `openDrawer() / closeDrawer()`: the drawer + scrim are appended to `#overlay-root`. Items in order: `Communities → go('communities')`, `Regional → go('regional')`, `Design & more → go('design')`, `Gigs & more → comingSoon('Gigs & more')`, `Settings → comingSoon('Settings')`. The drawer closes on scrim tap, on any route change, and on `popstate`.
  - Home layout per `Homapage.png` (§6.1):
    - top bar with `button.menu-btn`
    - `button.search-bar` → `go('search')`
    - banner `.genre-banner` with heading `THIS WEEK GENRE IS ROCK`, guitar art, and `Explore more` → `go('search')`
    - heading `Top songs voted by listeners`
    - the rows in `ul.song-list`
    - fixed bottom nav: Home active; Chat → `comingSoon('Chat')`; Profile → `comingSoon('Profile')`
  - Polish: rows stagger in, the guitar does a slow subtle float, and the banner has a faint magenta glow.

- [ ] **Step 1: Write failing e2e** `tests/e2e/home.spec.js`:
```js
test('home lists 7 top songs in order', /* .song-row data-song-id order === HOME_TOP */);
test('row opens player route', /* tap row maushi → hash '#player/maushi' */);
test('double-tap row navigates once', /* dblclick row; after 1s, document.querySelectorAll('[data-screen="player"]').length <= 1 and history.length grew by 1 */);
test('add button toggles and does not navigate', /* tap .add-btn → aria-pressed=true, toast 'Added to your library', hash still #home */);
test('Explore more and search bar go to search', ...);
test('drawer opens, Regional navigates and closes drawer', ...);
test('drawer Settings shows coming soon and stays', ...);
test('browser back closes drawer with no scrim left', /* open drawer, go('communities') via item, page.goBack() → no .scrim in DOM */);
test('bottom nav chat → coming soon toast', ...);
test('typos fixed: text "listeners" present, "listerners" absent; drawer has "Regional"', ...);
```
  The player route has no screen yet; assert the hash only.
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Implement, including the stub `js/lib/now-playing.js` exporting `setQueue(ids, index)`, `onNowPlaying(fn) → unsubscribe` and `current() → null`.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Screenshot Home and the open drawer at 412×917. Compare with `Homapage.png` and `Homapage-1.png` side by side. Fix layout drift.
- [ ] **Step 6:** Commit `feat: home screen, song rows, side drawer`.

---

### Task 5: Player state, beat engine, mute

**Files:**
- Create: `js/lib/player-state.js`, `js/lib/audio.js`, `tests/unit/player-state.test.mjs`, `tests/e2e/sound.spec.js`
- Modify: `js/lib/now-playing.js` (replace stub), `js/main.js` (wire `#sound-toggle`)

**Interfaces:**
- Produces:
  - `player-state.js` (pure; no DOM, no Web Audio):
    - `createPlayer({ now = () => performance.now() } = {})` → an object with:
      - queue: `setQueue(ids: string[], index: number)`, `current() → id|null`, `next() → id`, `prev() → id` (both wrap)
      - transport: `play()`, `pause()`, `toggle()`, `isPlaying() → boolean`
      - clock: `elapsed() → seconds` (frozen while paused), `seek(sec)`
      - `subscribe(fn) → unsubscribe`, called on queue, play or pause changes
    - Changing the song resets elapsed to 0.
    - `formatTime(sec) → 'm:ss'`
    - `lyricIndexAt(elapsedSec, lineCount, secondsPerLine = 4) → floor(elapsed / secondsPerLine) % lineCount`
  - `audio.js`: `class BeatEngine { start(seed: number); stop(); setMuted(b: boolean); get muted(); }`
    - Lazily creates an `AudioContext` on the first `start()` (always called from a gesture).
    - The beat is an original lo-fi loop, 80–90 BPM (tempo and key derived from `seed`): kick, clap or snare, hat, warm chord pad or bass, low-pass filtering. It is scheduled with a look-ahead scheduler.
    - `isMutedStored() → boolean` and `storeMuted(b)` use `localStorage['musiq:muted']`.
  - `now-playing.js` (singleton):
    - Re-exports `setQueue`, `current`, `next`, `prev`, `toggle`, `isPlaying`, `elapsed` and `seek` bound to one `createPlayer()`.
    - `onNowPlaying(fn)`.
    - On play it calls `engine.start(seedFromId(id))`; on pause, `engine.stop()`.
    - `getEngine()`.
    - Song duration ends playback: when `elapsed() ≥ duration`, auto `next()` and keep playing.
  - `#sound-toggle`: shows the sound/soundOff icon, toggles `engine.setMuted` and storage, and sets `aria-pressed` (true = muted). Initial state comes from storage.

- [ ] **Step 1: Write failing unit tests** `tests/unit/player-state.test.mjs` with a fake clock:
```js
test('elapsed advances only while playing', /* now=0 play; now=3000 → 3; pause; now=9000 → 3 */);
test('next/prev wrap around queue', /* ['a','b','c'] at 2: next → 'a'; prev from 0 → 'c' */);
test('changing song resets elapsed', ...);
test('formatTime', /* 0→'0:00', 95→'1:35', 302→'5:02' */);
test('lyricIndexAt cycles', /* (0,6)→0, (4.1,6)→1, (24,6)→0 */);
test('subscribe fires on play, pause, setQueue; unsubscribe stops it', ...);
```
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement `player-state.js`. Run unit tests. Expected: PASS.
- [ ] **Step 4: Write failing e2e** `tests/e2e/sound.spec.js`:
  - `mute persists across reload`: tap `#sound-toggle` → `aria-pressed=true`; reload → still true.
  - `muted play still advances clock`: mute, then `__musiq.setQueue(['neelay'],0); __musiq.toggle()`; after 1.5s `__musiq.elapsed() > 1`; no page errors.
  
  Add `setQueue`, `toggle` and `elapsed` to `window.__musiq`.
- [ ] **Step 5:** Implement `audio.js`, the `now-playing.js` wiring and the toggle. Run `npm test`. Expected: PASS.
- [ ] **Step 6:** Manually start the server, play, and confirm the beat sounds musical (not clicky or harsh). Adjust the envelopes.
- [ ] **Step 7:** Commit `feat: player state, generated lo-fi beat, mute toggle`.

---

### Task 6: Ticket player screen

**Before starting:** invoke `/frontend-design`.

**Files:**
- Create: `js/screens/player.js`, `css/screens/player.css`, `tests/e2e/player.spec.js`, `tests/e2e/motion.spec.js` (first motion test)
- Modify: `js/main.js` (register)

**Interfaces:**
- Consumes: `now-playing` API, `formatTime`, `lyricIndexAt`, `LYRICS`, `getSong`, `backButton`, `onTap`, `comingSoon`, `openShareSheet` (Task 7; until then a stub `js/components/share-sheet.js` exporting `openShareSheet({ context })` that toasts).
- Produces: `render(['<songId>'])` → `null` for an unknown id (the router redirects home). If the current queue doesn't contain the id, call `setQueue([id], 0)`. DOM (per `Artist discovery.png` / `-4`, §6.10):
  - `.player-topbar` with back + `button.share-btn`
  - `.ticket`: notched top/bottom edges, perforation dots, side half-circle cut-outs (CSS masks or SVG)
    - `.ticket-artist.serif-name` (artist upper-cased)
    - `.ticket-cover`, either `img` (large) or `.vinyl-label` (thumb quality: the small cover sharp at native size, centred on an SVG record that spins while playing)
    - `button.pencil-btn`, `.track-title`, `.track-artist`, `button.add-btn`
    - `input[type=range].progress` (seekable), `.time-current`, `.time-total`
    - `button.prev-btn`, `button.play-btn[aria-pressed]`, `button.next-btn`
    - `.lyrics` with one `p.lyric` per line; the active one has `.is-active` (bold, larger, scrolled to centre)
  - Behaviour:
    - Time, progress and lyrics update via `requestAnimationFrame` while mounted (stopped in `leave`).
    - Prev/next → `go('player/'+id)` with a horizontal slide.
    - Pencil: large cover → `go('editor/'+id)`; thumb → `comingSoon('Editing this cover')`.
    - Artist name tap (title-area artist or ticket header): `artistId === 'dizlaw'` → `go('artist/dizlaw')`, else `comingSoon(\`${artist}'s profile\`)`.
    - Share → `openShareSheet({ context: song })`.
  - Entry (GSAP): the ticket prints down from the top edge (clip-path reveal + slight overshoot), then the cover pops in.
  - Background: magenta→black gradient plus a subtle beat-synced glow (pulse every 60/BPM s, driven by the clock, not the audio).
  - Fit rule (§9): controls are always within the viewport. The cover shrinks first (min ~45% of width), and the lyrics area scrolls inside the ticket.

- [ ] **Step 1: Write failing e2e** `tests/e2e/player.spec.js`:
```js
test('deep link renders song', /* goto '/#player/neelay' → .track-title 'Neelay', .ticket-artist 'DIZLAW', .time-total '2:49' */);
test('unknown song id → home', /* '/#player/nope' → [data-screen=home] */);
test('play advances time and lyric', /* tap .play-btn; after 4.5s .time-current != '0:00' and .lyric.is-active index ≥ 1 */);
test('muted play still advances', /* tap #sound-toggle then play → time advances */);
test('thumb-quality song uses vinyl label, large uses img', /* #player/maushi → .vinyl-label; #player/woh → .ticket-cover img */);
test('pencil: woh → editor route; maushi → coming soon toast', ...);
test('artist tap: neelay → #artist/dizlaw; woh → coming soon', ...);
test('next from home queue goes to following song', /* from home tap maushi row, tap .next-btn → #player/vaastara */);
test('controls visible on small phone', /* viewport 360x640, '/#player/woh' → .play-btn boundingBox fully within viewport */);
```
  `tests/e2e/motion.spec.js`: with motion enabled, open `#player/woh`, wait 1.5s, no page errors, `.ticket` visible. Screenshot it for review.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Screenshot `#player/woh` and `#player/maushi`. Compare with `Artist discovery.png`. Fix drift in the ticket shape and spacing.
- [ ] **Step 6:** Commit `feat: ticket player with lyrics, vinyl-label covers, transport`.

---

### Task 7: Share sheet

**Files:**
- Create: `css/screens/share.css`, `tests/e2e/share.spec.js`
- Modify: `js/components/share-sheet.js` (replace stub)

**Interfaces:**
- Consumes: `CONTACTS`, `filterByQuery` (create `js/lib/filter.js` here if it doesn't exist yet: `filterByQuery(items, query, key = 'name')` is a case-insensitive trimmed substring match where empty returns all items; `filterByCategory(items, category|null, key = 'category')`), plus a unit test `tests/unit/filter.test.mjs`.
- Produces: `openShareSheet({ context })` appends `.scrim` + `.sheet.share-sheet` to `#overlay-root`. The page behind gets the magenta tint and dim of `Artist discovery-1`. The sheet has:
  - `input.share-search` (empty, placeholder `Search friends`)
  - `ul.contact-list` > `li.contact[data-id][aria-selected]` (single select; the selected one is mint, as in `-2`)
  - `.share-empty` with `No matches` when the filter result is empty
  - `button.share-confirm`: `.btn-outline`, disabled until a contact is selected, then `.btn-mint`
  
  Confirm → close + `toast(\`Shared with ${name}\`)`. It closes on scrim tap, on a drag down > 80px on the handle, on `popstate` and on route change. It animates up with a spring and down with ease-in.

- [ ] **Step 1: Write failing tests.** Unit: `filterByQuery` (`'ali'` matches `Alia D'souza`; `'  '` → all; `'zz'` → []), `filterByCategory` (null → all). E2E:
```js
test('share flow selects and confirms', /* #player/woh, tap .share-btn, confirm disabled; tap Alia → aria-selected, confirm enabled; tap → toast "Shared with Alia D'souza", no .sheet */);
test('search filters and shows empty state', /* type 'zz' → .share-empty visible */);
test('back button closes sheet without leaving player and no scrim remains', /* open sheet, page.goBack() → no .scrim; [data-screen=player] or prior screen visible with no overlay */);
```
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. To make browser back close the sheet without leaving the player, push a `history.pushState({ overlay: true }, '')` entry on open; `popstate` with an overlay open closes it (the router must ignore popstate events that don't change the hash). Apply the same mechanism to the drawer in Task 4's code.
- [ ] **Step 4:** Run `npm test`. Expected: PASS, including the Task 4 drawer test.
- [ ] **Step 5:** Commit `feat: share sheet with live filter and single select`.

---

### Task 8: Search screen and genre wheel

**Before starting:** invoke `/frontend-design`.

**Files:**
- Create: `js/lib/wheel-math.js`, `tests/unit/wheel-math.test.mjs`, `js/screens/search.js`, `css/screens/search.css`, `tests/e2e/search.spec.js`

**Interfaces:**
- Produces:
  - `wheel-math.js` (rotation in degrees, clockwise positive; slice 0 starts at 12 o'clock):
    - `SLICE_DEG = 45`
    - `sliceCenter(i) = i*45 + 22.5`
    - `indexUnderPointer(rotation) → int 0..7`
    - `rotationFor(i, fromRotation, extraTurns = 0) → number`: the smallest `r ≥ fromRotation + extraTurns*360` with `indexUnderPointer(r) === i` and the slice centre exactly under the pointer
    - `flickTurns(velocityDegPerSec) → int`, clamped to 2..6
  - Search screen (§6.7):
    - back, `input.search-input` (placeholder `Search artist or song`), `ul.search-results`: matching songs as `songRow`s by title or artist, queue = the results; shown only when the query is non-empty, with `No matches` when empty. While results show, the wheel is hidden.
    - heading `Explore Genres`, `.wheel-pointer` (outlined triangle), `svg.genre-wheel` > `g.slice[data-index]` alternating magenta/maroon with white labels; the selected slice is mint with black text
    - `button.spin-btn` labelled `Spin`
  - Behaviour:
    - **Spin / flick** (pointer drag with release velocity, or the spin button) → GSAP tween to `rotationFor(1, current, flickTurns(v))`, duration 2.6–3.4s, ease `power4.out`. Then R&B goes mint, plus a short 600ms beat, then `go('genre/rnb')`.
    - **Tap a slice** → mint flash, then tween (≈0.8s) to `rotationFor(i, current)`. Index 1 → `go('genre/rnb')`. Others → `comingSoon(\`${GENRES[i]}\`)` and stay.
    - Entry: the wheel scales from 0.6 and rotates −90° into place; the heading fades up.
    - `REDUCED`: the spin is a 300ms fade to the final rotation.

- [ ] **Step 1: Write failing unit tests:**
```js
test('indexUnderPointer at 0 is slice 7 boundary-safe', /* rotation -22.5 → 0 ; rotation 22.5 → 7 */);
test('rotationFor lands target under pointer', /* for i in 0..7, from in [0, 123, -400]: indexUnderPointer(rotationFor(i, from, 3)) === i */);
test('rotationFor respects minimum turns', /* rotationFor(1, 123, 4) >= 123 + 1440 && < 123 + 1440 + 360 */);
test('flickTurns clamps', /* 0 → 2, 1e6 → 6 */);
```
  (Pointer at top: slice `i` is under the pointer when `(sliceCenter(i) + rotation) mod 360 ≡ 0`, i.e. `indexUnderPointer(r) = floor(mod(-r, 360) / 45)`.)
- [ ] **Step 2:** Run. Expected: FAIL. Implement `wheel-math.js`. Run. Expected: PASS.
- [ ] **Step 3: Write failing e2e:**
```js
test('spin always lands on R&B and opens genre', /* tap .spin-btn → within 5s hash '#genre/rnb' */);
test('tap R&B slice opens genre', ...);
test('tap Jazz slice → coming soon, stays on search', ...);
test('typing filters songs; clearing restores wheel', /* type 'diz' → rows include neelay, kaala-teeka; clear → .genre-wheel visible */);
test('no-match query shows No matches', ...);
```
- [ ] **Step 4:** Implement the screen. Run `npm test`. Expected: PASS. Add a motion test that spins and screenshots mid-spin (no errors).
- [ ] **Step 5:** Commit `feat: genre wheel with rigged momentum spin and search`.

---

### Task 9: R&B playlists and playlist detail

**Before starting:** invoke `/frontend-design`.

**Files:**
- Create: `js/screens/genre.js`, `js/screens/playlist.js`, `css/screens/genre.css`, `css/screens/playlist.css`, `tests/e2e/playlists.spec.js`

**Interfaces:**
- Consumes: `RNB_SECTIONS`, `PLAYLISTS`, `songRow`, `setQueue`, `toggle`, `go`.
- Produces:
  - `genre` screen: `render(['rnb'])` (other params → `null`). Per `Search-4.png`: sections with serif headings, horizontal snap carousels of `.pl-card[data-id]` (cover + caption). Card → `go('playlist/'+id)`. Cards cascade in.
  - `playlist` screen: `render([id])` (unknown → `null`). Per `Search-3.png`: centred title, `button.pl-header-cover` (with a pulsing `.play-badge`), caption, and a `ul.song-list` of `songRow`s with queue = tracks.
    - **Header cover tap:** if `headerSong` is set → `setQueue([headerSong, ...tracks], 0)`, start playback, `go('player/'+headerSong)`. Otherwise → `setQueue(tracks, 0)` and `go('player/'+tracks[0])`.
    - Entry: the header cover scales up from the tapped card's rect. The genre screen stores the rect in `sessionStorage['musiq:fromRect']`. Fall back to a fade.

- [ ] **Step 1: Write failing e2e:**
```js
test('genre shows three sections in order', ...);
test('darzi card opens Alternative R&B playlist with 4 tracks', /* .song-row ids === ['neelay','shor','rukawat','ishq'] */);
test('header cover plays Woh', /* tap .pl-header-cover → '#player/woh' and .play-btn[aria-pressed=true] */);
test('other card opens playlist template with its own cover', ...);
test('unknown playlist id → home', ...);
```
- [ ] **Step 2:** Run. Expected: FAIL. Implement. Run `npm test`. Expected: PASS.
- [ ] **Step 3:** Screenshot both screens against `Search-4` / `Search-3`. Fix drift.
- [ ] **Step 4:** Commit `feat: R&B playlists carousel and playlist detail with Woh entry`.

---

### Task 10: Artist profile and bio storyboard

**Before starting:** invoke `/frontend-design`.

**Files:**
- Create: `js/screens/artist.js`, `css/screens/artist.css`, `tests/e2e/artist.spec.js`

**Interfaces:**
- Consumes: `ARTISTS.dizlaw`, `songRow`, `getSong`, `openShareSheet`, `backButton({variant:'mint'})`, `backButton({variant:'chevron'})`.
- Produces: `render(['dizlaw'])` (other ids → `null`). Per `Artist discovery-5` (§6.12):
  - mint back, vertical `.hint` `Click profile to know more` (pulsing), `button.artist-photo`, `.serif-name` `DIZLAW`, `.listeners`
  - `button.follow-btn[aria-pressed]` (text `Follow` ↔ `Following`), `button.artist-share`
  - `ul.song-list` (queue = artist songs)
  - `New releases` with `button.release-card` (magenta border) → `setQueue([newRelease],0)` + `go('player/neelay')`
  - **Bio storyboard** (`button.artist-photo` tap → class `is-bio` on the screen plus one GSAP timeline, reversible). The steps follow `-6 → -7 → -8 → -9` exactly as §6.12 lists:
    1. The rest fades out; the photo moves to the top; an SVG `.vinyl` slides out from behind the photo and spins, with a curved arrow.
    2. The background floods magenta.
    3. Magenta→black gradient; `.bio-panel` (maroon) extends down from the photo.
    4. `.bio-text` reveals line by line ("Azadi Records" underlined; tap → `comingSoon('Azadi Records')`); `.city-stamp` (white diamond, maroon ring, mint `NAVI MUMBAI` label, rotated about −35°) slams in with a scale overshoot. The back control swaps to the chevron.
  - Chevron → reverses the timeline (`is-bio` removed when done). The browser back while in bio mode also reverses instead of leaving: push an overlay history entry on open, as in Task 7.

- [ ] **Step 1: Write failing e2e:**
```js
test('profile renders name, listeners, 4 songs', ...);
test('follow toggles', ...);
test('photo opens bio with stamp and chevron; chevron returns', /* tap .artist-photo → .bio-text contains 'Azadi Records', .city-stamp text 'NAVI MUMBAI', .back-btn.chevron visible; tap → .is-bio gone, .follow-btn visible */);
test('browser back in bio mode returns to profile, not previous route', ...);
test('release card opens Neelay player', ...);
test('share opens sheet', ...);
```
  Motion spec: open the bio with motion enabled; screenshot after 2.5s; no errors.
- [ ] **Step 2:** Run. Expected: FAIL. Implement. Run `npm test`. Expected: PASS.
- [ ] **Step 3:** Screenshot the profile and bio against `Artist discovery-5` / `-9`. Fix drift.
- [ ] **Step 4:** Commit `feat: artist profile with vinyl bio storyboard`.

---

### Task 11: Regional: state search, Gujarat map, artist card

**Before starting:** invoke `/frontend-design`.

**Files:**
- Create: `js/screens/regional.js`, `js/screens/map.js`, `js/screens/artist-card.js`, `css/screens/regional.css`, `css/screens/map.css`, `css/screens/artist-card.css`, `tests/e2e/regional.spec.js`

**Interfaces:**
- Consumes: `STATES`, `filterByQuery` (strings: wrap as `{name}`), `assets/map/gujarat.svg`, `gujarat-pins.json` (fetched), `ARTISTS.bhandrankar`, `assets/icons/map-pin.webp`.
- Produces:
  - `regional`: per `Map search.png`: back, label `Search the state`, `input.state-search`, `ul.state-list > li.state-row` (`.row-card`). Live filter; `No matches` when empty. Gujarat → `go('map/gujarat')`; others → `comingSoon(state)`.
  - `map`: `render(['gujarat'])` (others → `null`). Title `Gujarat`, an inline SVG silhouette (fetched and inlined so it can animate), and 10 `button.pin` absolutely positioned from the JSON percentages, each with an `aria-label`. Every pin → mint, then `go('artist-card/bhandrankar')`, storing the pin rect in `sessionStorage['musiq:fromRect']`. Entry: the silhouette draws in (stroke-dash outline, then fill fades in), then pins drop with a bounce, staggered 60ms. The featured pin gently pulses.
  - `artist-card`: `render(['bhandrankar'])`. Magenta→black gradient, `.artist-card` (maroon, radius 12) with a `.serif-name` underlined `BHANDRANKAR`, B&W photo and tagline. The card grows from the stored pin rect with a 3D tilt-in. Polish: pointer-following tilt (≤8°). A card tap → `comingSoon('Full profile')`.

- [ ] **Step 1: Write failing e2e:**
```js
test('state list filters; Gujarat opens map', /* type 'guj' → 1 row; tap → '#map/gujarat' */);
test('other state → coming soon', ...);
test('map has 10 pins; any pin opens artist card', /* tap 3rd pin → '#artist-card/bhandrankar', text 'Vadodara' */);
test('deep link #map/gujarat renders silhouette svg path', ...);
```
- [ ] **Step 2:** Run. Expected: FAIL. Implement. Run `npm test`. Expected: PASS.
- [ ] **Step 3:** Screenshot the map against `Android Compact - 8` and the card against `-9`. Fix drift.
- [ ] **Step 4:** Commit `feat: regional state search, animated Gujarat map, artist card`.

---

### Task 12: Communities

**Before starting:** invoke `/frontend-design`.

**Files:**
- Create: `js/screens/communities.js`, `css/screens/communities.css`, `tests/e2e/communities.spec.js`

**Interfaces:**
- Consumes: `COMMUNITY_CARDS`, the icons in `assets/icons/`.
- Produces: per `Android Compact - 15`: a top band with back + title `Communities`, 4 `.community-card` elements (3D icon left, `.cc-title`, `.cc-body`), and a fixed `button.join-btn` (`JOIN`, outlined).
  - **Staged entry** (GSAP timeline, §6.3): the cards appear with bodies only and titles at opacity 0 (frame 17) → the titles slide in, staggered (frame 11) → JOIN rises in (frame 15). The 3D icons float subtly.
  - JOIN → mint fill, text `You're in!`, `aria-pressed=true`, plus a particle burst (small mint/magenta dots via GSAP, ≤40 elements, removed afterwards). A second tap does nothing.

- [ ] **Step 1: Write failing e2e:**
```js
test('shows 4 cards with titles and bodies', /* titles exactly: 'Live Listening Room','Help Shape the Release','Community Challenges','Community Events' */);
test('join toggles to You\'re in!', ...);
test('join visible on small phone', /* 360x640 → .join-btn boundingBox within viewport */);
```
- [ ] **Step 2:** Run. Expected: FAIL. Implement. Run `npm test`. Expected: PASS. Run the motion screenshot.
- [ ] **Step 3:** Commit `feat: communities screen with staged reveal and join celebration`.

---

### Task 13: Design & more and cover editor

**Before starting:** invoke `/frontend-design`.

**Files:**
- Create: `js/screens/design.js`, `js/screens/editor.js`, `css/screens/design.css`, `css/screens/editor.css`, `tests/e2e/design-editor.spec.js`

**Interfaces:**
- Consumes: `DESIGN_ITEMS`, `filterByQuery`, `filterByCategory`, `getSong`.
- Produces:
  - `design`: per `Search-6.png`: back, `input.design-search` (placeholder `Search artist or project`), chips `button.chip[data-cat]` for `Album Art`, `Merch`, `Posters` (`Posters` maps to category `Poster`). One active chip at a time (mint); tapping the active chip clears it. `ul.design-list > li.design-row` (thumb or a gradient initials tile `.initials`, name, category right-aligned). Filtering animates the reflow (FLIP via GSAP or a CSS transition on height/opacity). Row → `comingSoon(name)`. `No matches` when empty.
  - `editor`: `render([songId])`. Returns `null` unless the song exists and `coverQuality === 'large'`. Per `Android Compact - 1/12`: back, `.editor-stage` (rounded) holding `img.editor-img`, `canvas.draw-layer` and the text layers, plus a toolbar of `button.tool[data-tool]` with tools `filters`, `pencil`, `text`, `save`, `layout`.
    - **filters:** toggles `.filter-tray` with 3 `button.filter-thumb[data-filter]`: `warm` (`sepia(.35) saturate(1.4) hue-rotate(-15deg)`), `mono` (`grayscale(1)`), `violet` (`hue-rotate(250deg) saturate(.8)`). Each thumb shows that filter applied to the cover. Tap → applies to `img.editor-img` (crossfade); tapping the active one removes it.
    - **pencil:** toggles drawing mode on the canvas (pointer events, 4px round mint stroke, DPR-aware sizing). The active tool is highlighted.
    - **text:** adds a `.text-layer` (contenteditable, initial text `musiq`, Fraunces, white with shadow), draggable within the stage.
    - **save:** `toast('Saved to your designs')`.
    - **layout:** `comingSoon('Layouts')`.

- [ ] **Step 1: Write failing e2e:**
```js
test('chips filter list; tapping active chip clears', /* Merch → 2 rows (Niel Kaiz, Neel.wav); tap Merch again → 7 */);
test('search filters design list', ...);
test('editor opens for woh with toolbar of 5 tools', ...);
test('editor for thumb song → home', /* '#editor/maushi' → [data-screen=home] */);
test('filters apply to image', /* tap filters, tap mono → img computed filter contains grayscale */);
test('pencil draws on canvas', /* activate pencil, mouse drag; canvas has non-transparent pixels (evaluate getImageData) */);
test('text tool adds draggable label', ...);
test('save toasts', ...);
```
- [ ] **Step 2:** Run. Expected: FAIL. Implement. Run `npm test`. Expected: PASS.
- [ ] **Step 3:** Screenshot both screens against `Search-6` / `Android Compact - 12`. Fix drift.
- [ ] **Step 4:** Commit `feat: design marketplace filters and cover editor`.

---

### Task 14: Intro, polish pass, README, deploy readiness

**Files:**
- Create: `css/screens/intro.css`, `README.md`, `tests/e2e/flows.spec.js`
- Modify: `js/main.js`, any screen CSS needing fixes from review

**Interfaces:**
- Produces:
  - **Intro** (§10): the `musiq` wordmark reveal (letters rise and stagger, mint underline sweep, music 3D icon pop), ≤1.5s, then fades into the first route. It is shown once per session (`sessionStorage['musiq:intro']`), skipped entirely on deep links (any hash other than empty/`#home`) and under `REDUCED`, and dismissed by a tap.
  - **README:** run locally (`python -m http.server`), `npm test`, deploying to GitHub Pages (Settings → Pages → Deploy from branch → `main` / root), and swapping images (replace the files in `assets/img/` with the same names, then run `python tools/crop.py` only if re-cropping).

- [ ] **Step 1: Write failing e2e** `tests/e2e/flows.spec.js`, the full jury walkthrough in one test, with no page errors throughout:
  - Home → drawer → Regional → Gujarat → pin → card → back ×3 → Home
  - search → spin → R&B → Darzi card → header cover → Woh player → share → Alia → Share
  - pencil → editor → mono filter → back → back
  - Neelay row via search → artist → bio → chevron → back
  - drawer → Communities → JOIN → back → drawer → Design & more → Merch
  
  Plus `intro shows once per session and skips on deep link`.
- [ ] **Step 2:** Run. Expected: FAIL (intro missing). Implement the intro. Fix whatever the walkthrough exposes. Run `npm test`. Expected: all PASS across the mobile and desktop projects.
- [ ] **Step 3: Polish review.** Screenshot every screen at 412×917, 360×640 and 1280×800 and view them all. Check against the screenshots, the colour tokens and the Global Constraints. Fix drift, overflow and text clipping.
- [ ] **Step 4:** Grep for absolute asset paths and uppercase or space filenames: `grep -rnE "(src|href)=\"/|url\(/" index.html css js` → expected no output; `find assets css js -name "*[A-Z ]*"` → expected no output.
- [ ] **Step 5:** Commit `feat: intro, polish pass, README with Pages deployment`.
- [ ] **Step 6:** Ask the student before pushing to `origin` (`https://github.com/devesh2511/musiq.git`) and enabling Pages. Pushing publishes the site.
