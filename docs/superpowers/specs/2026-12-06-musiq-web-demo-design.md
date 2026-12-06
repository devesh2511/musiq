# musiq: Interactive Web Demo (Design)

**Date:** 2026-12-06
**Source design:** Figma screenshots in `Screenshots/` (412×917 Android Compact frames; `Homapage.png` is 412×946). No Figma file is available.

---

## 1. Intent

musiq is a UI/UX student's app concept for discovering **regional, local, upcoming and underrated Indian artists**. The student will present it to a **jury**. This site turns the static Figma screens into a clickable, animated, phone-sized web prototype. It will be deployed to **GitHub Pages** so the student can share a URL.

The jury is grading **the student's own design**. The site must make that design feel alive and real without replacing it with someone else's.

The student asked for an experience that is: interesting, exciting, unique, rich in animation, and easy to use.

## 2. Goals, non-goals, anti-goals

**Goals**
- Every designed screen exists and is reachable through the flows the screenshots imply (§6).
- Motion everywhere it helps: screen transitions, the genre wheel spin, map pins, the vinyl flip, the drawer, the ticket player, tap feedback.
- A layer of tasteful polish on top of the design (decided: "A + B"): 3D icons from 3dicons, glow and depth, refined type. Layout, colours and content stay the student's.
- It plays real sound: a generated beat with a mute toggle.
- It looks right both on a phone (full screen) and on a laptop or projector (inside a phone frame).
- Deployable to GitHub Pages as plain static files.

**Non-goals**
- No back end, accounts, real search, real sharing or real persistence. Everything is demo data.
- No new screens for undesigned destinations. Those show "coming soon" (decided: option 1).

**Anti-goals** (failure even if it technically works)
- Redesigning the student's screens until the jury sees our work instead of theirs.
- Dead ends or "coming soon" landing in the middle of a primary demo flow (which is why the wheel always lands on R&B).
- Janky or slow motion on a mid-range phone.
- Anything that breaks on the live GitHub Pages URL but worked locally (path case, absolute paths, CDN outages).

## 3. Constraints

- **Stack:** HTML, CSS and vanilla JavaScript, plus **GSAP**, vendored into the repo (no CDN). No build step, no framework, no npm needed to run.
- **Hosting:** GitHub Pages served from the repo root. `index.html` sits at the root. All paths are relative. Filenames are lowercase kebab-case with no spaces; Windows hides case mismatches that Pages will 404 on.
- **Assets:** images are **cropped from the screenshots**, since there is no Figma file. Resolution is limited (frames are 412px wide). Crops live in `assets/img/` under stable names so the student can drop in higher-resolution exports later.
- **Fonts:** self-hosted woff2. Body is **Inter** (matches the screenshots). Artist names and section headings use a serif. The screenshots show a slab-ish bookish serif (e.g. "DARZI", "Alternative R&B"). The builder picks the closest free match (e.g. Fraunces or Roboto Slab) and notes the choice.
- **Audio:** Web Audio API only, no audio files. Audio must start from a user gesture (tapping play). Animations are driven by the clock and playback state, **not** by audio output, so a muted device (e.g. an iPhone's silent switch) still gets the full visual experience.
- **Tools the student named:** the `/frontend-design` and `/ui-ux-pro-max:design` skills must guide the visual and interaction work during implementation. The **3dicons MCP** supplies the 3D icons (CC0 licence, webp, 400px).
- **Public URL:** the site shows real artists' photos and covers, plus the share-sheet avatars from the design. The student has been told it's public; leaving them in is their call (default: keep them).

## 4. Approaches considered

| Approach | Trade-off | Verdict |
|---|---|---|
| **1. Single page, vanilla HTML/CSS/JS.** One `index.html`, every screen a section, a small hash router, CSS and Web Animations for everyday motion. | Zero dependencies, fast, editable by the student, audio continues across screens. Elaborate choreography takes more hand-written code. | **Chosen as the base.** |
| **2. Same + GSAP** for showpiece animation. | Richer physics and timelines, faster to tune. An extra library, and code that's slightly less approachable. | **Chosen for showpieces only.** |
| 3. One HTML file per screen. | Simplest mental model, but full reloads kill transitions and cut the beat mid-song. | Rejected. |

**Decision (student picked "1 and 2"):** a vanilla single-page app with hash routing for structure, screen transitions and everyday micro-interactions. GSAP is used for the showpieces: wheel spin-and-settle, vinyl flip and bio reveal, map pin drop, ticket player tear-in, Communities staged reveal, and the JOIN celebration.

## 5. Visual system (sampled from screenshots)

| Token | Value | Where |
|---|---|---|
| `--bg` | `#000000` | app background |
| `--magenta` | `#D600C7` | genre banner, map, gradients, wheel |
| `--maroon` | `#720000` | ticket player, artist cards, wheel, chips |
| `--mint` | `#5BFFB8` | **pressed/selected state** throughout the prototype; active drawer item; selected share contact; enabled Share button |
| `--surface` | `#0D0D0D` → `#262626` | list rows and cards use a left-to-right dark gradient |
| `--header` | `#1E1E1E` | top bar band, bottom nav |
| `--text` | `#FFFFFF`; secondary ~`#A0A0A0` | |

- **Signature backgrounds:** a vertical gradient from magenta at the top to black at the bottom (player, artist card, artist bio).
- **Pressed state rule (from the prototype):** a tapped row, button or drawer item flashes **mint with black text**, then navigates. Keep this; it's the student's interaction language. Add a short (~150–200ms) mint flash before the transition.
- **Polish layer (B):** subtle glow on mint and magenta elements, soft shadows and depth on cards, gentle hover/press scale, 3D icons where listed in §7. Polish must not change layout or colour roles.
- Respect `prefers-reduced-motion`: replace large motion with fades.

## 6. Screens, flows and behaviour

**Back affordance rule:** every screen except Home gets a top-left back arrow in the design's own style (thin white curved arrow, as on the player and state search). Screens drawn without one (genre wheel, R&B playlists, playlist detail, Gujarat map, artist card, Design & more, editor, Communities) get it added in the same position. The artist profile keeps its mint-square back arrow as designed. The presenter must never be stuck relying on the browser's back button. **Call.**

Route names are the hash (`#home`, `#player`, …). The browser back button works. The design's back arrows go to the previous route.

### 6.1 Home (`#home`): `Homapage.png`
- Top bar: hamburger (opens the drawer).
- Search bar: tapping it goes to `#search`.
- Genre banner "THIS WEEK GENRE IS ROCK" with the guitar art: **"Explore more" → `#search`** (the genre wheel). No Rock playlist was designed.
- "Top songs voted by listeners": Maushi, Vaastara, Shor, Kaala Teeka, 8PETI, Rukawat, Ishq. Each row shows cover thumb, title, artist, duration and a **+** button.
  - Row tap → `#player/<song-id>`.
  - **+** → animates into a check, toast "Added to your library". Tapping again toggles back.
  - Polish: rows stagger in on entry. Small animated equaliser bars on the row currently playing.
- Bottom nav: Home (active), Chat → "coming soon", Profile → "coming soon".
- Copy fixes: "listerners" → "listeners" (and "Reigonal" → "Regional" in the drawer). **Call:** obvious typos fixed.

### 6.2 Side drawer: `Homapage-1/2/3.png`
- Slides in from the left over a dimmed home screen. Items stagger in.
- Communities → `#communities`. Regional → `#regional`. Design & more → `#design`. Gigs & more → "coming soon". Settings → "coming soon".
- Tapping an item flashes mint (as in Homapage-2/3), then navigates and closes the drawer. Tapping the scrim closes it.

### 6.3 Communities (`#communities`): `Android Compact - 17 → 11 → 15`
These three frames are **animation keyframes**, not separate screens. On entry:
1. Cards appear with descriptions only (17).
2. Titles animate in (11).
3. The **JOIN** button rises in at the bottom (15).

- Cards: Live Listening Room, Help Shape the Release, Community Challenges, Community Events. Icons are replaced with 3dicons (§7).
- The top grey band gets a "Communities" title and a back arrow (polish; the band is blank in the design).
- **JOIN** → mint fill, label becomes "You're in!", plus a brief celebratory burst (GSAP). Toggling back isn't needed.
- Card taps: a subtle press only. No destination was designed.

### 6.4 Regional: state search (`#regional`): `Map search.png`, `Map search-1.png`
- Back arrow, "Search the state" label, search field, and the list Tamil Nadu, Maharashtra, Rajasthan, Himachal Pradesh, Gujarat.
- Typing filters the list live.
- **Gujarat → `#map/gujarat`** (mint flash first). Other states → "coming soon".

### 6.5 Gujarat map (`#map/gujarat`): `Android Compact - 8`, `-10`
- Title "Gujarat", the magenta state silhouette, and 10 white pins.
- The silhouette needs a **vector outline of Gujarat**. The builder sources a public-domain/CC SVG outline (or traces one) and colours it `--magenta`. It must not be a raster crop, which would be blurry.
- Entry: the map scales and fades in, then pins drop in with a bounce and stagger (GSAP). They are 3D pins or the design's white pins with polish (builder's call, with the 3D pin preferred).
- **Pins:** the pin highlighted mint in `-10` (left-centre) opens the artist card. The builder may make all pins open the same card, or only that pin with "coming soon" on the others. **Call: all pins open the card**, so the jury can't miss it. Tapped pin turns mint.
- → `#artist-card/bhandrankar`.

### 6.6 Artist card (`#artist-card/bhandrankar`): `Android Compact - 9`
- Magenta→black gradient background, a maroon card with "BHANDRANKAR" (serif, underlined), B&W portrait, and "Independent rapper-producer hailing from Vadodara, Gujarat".
- Entry: the card rises from the tapped pin's position with a slight 3D tilt-in. Polish: subtle tilt that follows touch or mouse.
- Back returns to the map. Tapping the card does nothing beyond a press (no profile designed). Builder may toast "Full profile coming soon".

### 6.7 Search and genre wheel (`#search`): `Search.png → Search-1`, `Search-5 → Search-2`
- Entry: the empty dark gradient screen with the search bar (Search.png) is the first frame. "Explore Genres" and the wheel then scale and rotate in (Search-1).
- Wheel slices: Hip/Hop, R&B, POP, Rock, Classical, Jazz, EDM, Fusion, alternating magenta and maroon. A triangle pointer sits at the top.
- **Spin (decided: A, always lands on R&B):** swipe or flick the wheel (or tap a "Spin" affordance near it). It spins with momentum and decelerates to rest with **R&B under the pointer**, then R&B flashes mint (Search-2). After a short beat → `#genre/rnb`.
- **Tap a slice:** it flashes mint (Search-5) and the wheel rotates that slice under the pointer (Search-2). R&B → `#genre/rnb`. Others → "coming soon", and the wheel stays put.
- Search field: typing shows matching songs and artists from the demo data, as rows (the home row component). Tapping a row opens the player. **Call:** minimal; it reuses an existing component and adds no new screen.

### 6.8 R&B playlists (`#genre/rnb`): `Search-4.png`
- Sections: Alternative R&B, Contemporary R&B, R&B Underground. Each is a horizontally scrolling carousel of large covers with "Artists & more" captions.
- Cards cascade in. Carousels scroll smoothly with snap.
- Card tap → `#playlist/<id>`. The Darzi-cover card in Alternative R&B is the designed one (Search-3). **Call:** other cards open the same playlist template with their own cover, title and captions, and the same track list.

### 6.9 Playlist detail (`#playlist/<id>`): `Search-3.png`
- Title (e.g. "Alternative R&B"), big cover, "Darzi, Dizlaw, Gunda, Kaif & more", and track rows Neelay, Shor, Rukawat, Ishq.
- Entry: shared-element transition, so the tapped cover grows into the header cover.
- Row tap → player. **+** behaves as on home.
- **Header cover tap → plays "Woh" by Darzi** (`#player/woh`). This is the designed hero player (`Artist discovery.png`), and the Darzi cover is the playlist's header art. A small play badge pulses on the header cover to invite the tap. **Call:** this is the primary route to Woh, the share sheet over it and the editor. The student's track list is not edited. Woh is also findable via search.

### 6.10 Ticket player (`#player/<song-id>`): `Artist discovery.png`, `-4`
- Magenta→black gradient. A maroon **ticket** with notched edges, perforation dots and side cut-outs. It holds the artist name (serif, underlined), cover art, pencil (left), title and artist, **+** (right), progress bar with times, prev / play / next, and a lyrics section with the current line bold and larger.
- Top bar: back arrow (left), share (right).
- **Entry:** the ticket "prints" or tears in (GSAP). The cover morphs from the row thumbnail where possible.
- **Play:** starts the generated beat (§8). The progress bar advances in real time, and lyrics advance line by line with the active line emphasised and scrolled into place. Polish: subtle pulse/visualiser glow tied to the beat clock.
- Prev/next move through the current list (home list or playlist) with a slide transition.
- **Covers:** large covers exist for Woh/Darzi and Neelay/Dizlaw, and the Search-4 playlist covers are large. Songs that only have ~55px row thumbnails (Maushi, Vaastara, 8PETI, …) **must not be stretched**. **Call:** show those inside a vinyl-label treatment, a small sharp cover centred on a spinning record, so low resolution isn't exposed.
- **Lyrics:** the design uses the same lyric block ("Woh, dheemi dheemi si hai woh…") on both players. **Call:** use it for all songs, as the design does.
- **Pencil** → `#editor/<song-id>` with this song's cover (the editor frames show the Darzi cover). **Only for songs with a large cover** (Woh, Neelay, playlist-cover songs). For thumb-quality songs the pencil shows "coming soon", so a 55px image is never blown up to the ~385px editor canvas.
- **Artist name** (title area or ticket header) → `#artist/dizlaw` for Dizlaw songs. Other artists → "coming soon".
- **Share** → share sheet (6.11).

### 6.11 Share sheet (overlay on player or artist): `Artist discovery-1/2/3`
- A bottom sheet slides up over the dimmed, magenta-tinted player.
- Search field (pre-filled "Alia" in the design; start empty) filters contacts live: Soham Mehta, Alia D'souza, Rohan Pandey, Dhawal Shetty, Sanjana Singh, with avatars cropped from the screenshots.
- Tapping a contact selects it (mint, -2). Single select.
- **SHARE** stays outlined until a contact is selected, then turns mint (-3). Tap → sheet closes, toast "Shared with Alia D'souza".
- Drag down or tap the scrim to dismiss.

### 6.12 Artist profile (`#artist/dizlaw`): `Artist discovery-5`, then storyboard `-6 → -7 → -8 → -9`
- **Profile (-5):** back arrow (mint square), a vertical hint "Click profile to know more", photo, "DIZLAW" (serif), "112.9k monthly listeners", **Follow** and **Share** buttons, songs (Dilbar, Neelay, Jahapana, Kaala Teeka) and "New releases" (Neelay card with magenta border).
  - Follow toggles to "Following" with a small pop. Share opens the share sheet. Rows open the player. The New releases card opens the Neelay player.
  - The hint gently pulses to invite a tap on the photo.
- **Tapping the photo plays the bio reveal, a storyboard (GSAP timeline):**
  1. (-6) The other content fades away. The photo moves to the top. A **vinyl record slides out** from behind the photo with a curved arrow and starts spinning.
  2. (-7) The background floods magenta.
  3. (-8) The background becomes a magenta→black gradient. A **maroon panel extends downward** from the photo.
  4. (-9) The bio text reveals (line by line or a soft typewriter) and a **"NAVI MUMBAI" stamp** slams in at an angle (white diamond, maroon ring, mint label). The back arrow turns into a **down chevron**.
  - The down chevron reverses the timeline back to the profile. "Azadi Records" in the bio is styled as a link but does nothing (or toasts "coming soon").
- Bio text (verbatim from -9): "Dishant Kamble, known as Dizlaw is a prominent breakout artist in the Indian independent music scene. He operates at a unique crossroads where vulnerable Hindi indie-pop storytelling meets smooth R&B and lo-fi hip-hop rhythms. signed to the tastemaker independent label Azadi Records, Dizlaw has quickly set himself apart from traditional, hyper-masculine rap stereotypes by crafting what critics describe as an "introspective, coming-of-age diary" set to music"

### 6.13 Design & more (`#design`): `Search-6.png`
- Search field "Search artist or project". Filter chips **Album Art**, **Merch**, **Posters** in maroon; the active chip goes mint.
- List: Niel Kaiz (Merch), Bombay Sunday (Album Art), Natkhat (Album Art), Vanya Noir (Poster), Neel.wav (Merch), Noor (Album Art), Rehan Sol (Poster). Only Noor and Rehan Sol have thumbnails in the design. **Call:** rows without thumbnails get a generated placeholder tile (initials on a magenta/maroon gradient) so the list looks intentional.
- Chips filter the list, with animated reflow. The search filters by name.
- Row tap → "coming soon". **Call:** the editor's entry point is the player's pencil (6.10), which matches the editor showing the player's cover.

### 6.14 Cover editor (`#editor/<song-id>`): `Android Compact - 1 → 12` (`-16` is a byte-identical duplicate of `-12`)
- Big rounded cover image and a tool bar: **filters** (three circles), **pencil**, **text (T)**, **save (folder+)**, **layout (grid)**.
- **Filters:** tapping reveals three filter thumbnails (warm/rose, greyscale, purple tint, as in -12) that slide up. Tapping one applies it to the main image with a crossfade. CSS filters are acceptable.
- **Pencil:** freehand drawing over the image (canvas), in a mint/white/magenta pen.
- **Text:** adds a draggable text label over the image.
- **Save:** toast "Saved to your designs".
- **Layout:** "coming soon".
- Back returns to the player.

### 6.15 "Coming soon"
A single shared toast/snackbar component: a short, friendly message, auto-dismissing after ~2s and styled in the app's language (dark pill, mint accent). It is used for every undesigned destination listed above.

## 7. 3D icons (3dicons MCP, CC0, webp)

Download at build time and commit to `assets/icons/` (do not hot-link). Suggested mapping, which the builder may adjust after previewing:

| Spot | Icon slug |
|---|---|
| Live Listening Room | `b81ead-headphone` |
| Help Shape the Release | `4e7918-thumb-up` |
| Community Challenges | `49654f-trophy` |
| Community Events | `0ef25b-calender` |
| Gujarat map pins (optional) | `1858b9-map-pin` |
| Intro/loader (optional) | `331e9c-music` |

Style: pick one material style (e.g. `color` or `gradient`) and angle consistently across the app. Utility icons (back, share, play, +, hamburger, search) stay flat line icons as in the design, done as inline SVG.

## 8. Audio

- **A generated, original lo-fi beat** built with the Web Audio API (kick, snare/clap, hat, a simple chord or bass loop, light filtering), at a tempo around 80–90 BPM. No samples, no files, no copyright issues.
- Starts on the first play tap. Pause and resume work. Per-song variation (key, tempo or pattern seed) is a nice-to-have so prev/next feel different.
- **Global sound toggle** in a corner (persisted in `localStorage`): when muted, playback is "silent but alive", with the progress bar, lyrics and visuals still running.
- Audio continues across screen changes. A mini indicator (e.g. equaliser bars on the playing row) shows what's playing.

## 9. Layout and viewport

- **Phone (< ~600px wide):** the app fills the viewport. Use `100dvh` and safe-area insets. The layout scales from the 412px design width. Long screens scroll internally. Fixed elements (top bar, bottom nav, JOIN) stay pinned.
- **Fit rule for tall frames** (player, artist bio): the design is 917px tall, but phone browsers show less. The ticket player compresses gracefully: the cover scales down first, then the lyrics area scrolls inside the ticket. Controls must always be visible without scrolling.
- **Laptop/projector (≥ ~600px wide):** the app renders inside a **phone frame** (412×~880 logical, scaled to fit the viewport height) centred on a dark stage. A subtle magenta ambient glow and the project name "musiq" sit beside or below it. No other chrome.
- Touch and mouse both work (swipe the wheel or drag with the mouse; drag down the sheet).

## 10. Intro (polish, small)

A brief (≤1.5s) "musiq" logo reveal on first load that resolves into Home. It is skippable on tap and shown once per session. **Call:** small, on-brand, and never blocks the demo.

## 11. Demo data and assets

- `data.js` holds songs (id, title, artist, duration, cover path, cover quality large/thumb, artistId), playlists, artists, contacts, states, design items and lyrics.
- **Image crops** (from `Screenshots/`, lowercase names): home row thumbs ×7; guitar banner art; Darzi cover (large, from `Android Compact - 1`); Neelay cover (large, from `Artist discovery-4`); Dizlaw photo (`Artist discovery-5/-6`); Bhandrankar portrait (`Android Compact - 9`); vinyl record (`Artist discovery-6`); R&B playlist covers (`Search-4`, about 225px, the best quality available); profile song thumbs; contact avatars ×5; Noor and Rehan Sol thumbs; filter thumbnails are generated from the Darzi cover with CSS filters rather than cropped.
- The builder records each crop's pixel size. Anything under ~120px is "thumb" quality and must never be displayed larger than about 1.5× its size (see the vinyl-label rule in 6.10).

## 12. Deployment

- The repo root contains `index.html`, `css/`, `js/` (including `vendor/gsap.min.js`), `assets/`, plus the existing `Screenshots/` and `docs/`.
- Enable GitHub Pages on `main`, root. Check the live URL on a real phone (ideally including an iPhone) and on a laptop before the jury.
- Out of scope for the build: creating the GitHub remote or repo. The student pushes, or asks for help with that separately.

## 13. Calls made without the student (review these)

1. "Explore more" → genre wheel (no Rock screen exists).
1a. "Woh" (hero player) is reached by tapping the playlist header cover.
1b. A back arrow is added to every non-Home screen that lacks one.
1c. The editor pencil works only on large-cover songs; otherwise "coming soon".
1d. Typos "listerners"/"Reigonal" corrected.
2. All Gujarat pins open Bhandrankar's card.
3. Every song row opens the player. Low-res covers use the vinyl-label treatment. All songs share the designed lyric block.
4. Other playlist cards reuse the playlist template and track list.
5. The editor is opened from the player's pencil. Design & more rows → "coming soon".
6. Communities gets a title in its top band. JOIN gets a celebration.
7. The search field on the Search screen filters demo songs and artists.
8. Placeholder tiles for Design & more rows without thumbnails.
9. Short skippable logo intro.
10. Fonts: Inter + the closest free serif.

## 14. Left to the builder

Exact easing and durations; GSAP timeline structure; the beat's sound design; crop coordinates; the 3dicons material and angle; the Gujarat SVG source; the phone frame's look; toast wording; file organisation within `css/` and `js/`.
