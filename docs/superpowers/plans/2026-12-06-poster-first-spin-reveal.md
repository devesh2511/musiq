# Poster-first player + spin-to-reveal artist card: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every song in the player opens on its poster, and a tap turns it into the scrubbable record. On Dizlaw's artist page, spinning the record slowly reveals the artist card.

**Architecture:** Pull the pointer handling out of `disc-scrub.js` into a generic `spin-drag.js` (angle tracking, 6px threshold, centre dead zone, pointer capture, tap detection). The player's scrub and the artist page's reveal both sit on top of it. The player gets one poster/record component for all songs. The artist page keeps its GSAP timeline, re-timed so a `spin` label marks the record's arrival; accumulated rotation maps to `tl.time()` between `spin` and `revealed`, and at 85% the timeline plays out to the stamp.

**Tech Stack:** Vanilla ES modules, CSS container queries, vendored GSAP (`window.gsap`), `node --test` unit tests, Playwright e2e (`mobile` project = 412×917, reduced motion; `motion` project = real motion).

**Spec:** `docs/superpowers/specs/2026-12-06-poster-first-spin-reveal-design.md` (read it first; it builds on `2026-12-06-disc-scrub-design.md`).

## Global Constraints

- **Do not commit anything** (the student's instruction). Every "commit" point is replaced by "leave changes in the working tree".
- No new dependencies.
- Copy, verbatim: poster hint `Tap the cover to spin the record`; record hint `Spin the record to skip ahead`; artist pill `Spin the record`; poster aria-label `Show record`; record aria-label `Show poster`.
- Numbers: one record turn = 30 s of song (unchanged); full artist reveal = **540°**; auto-complete at **≥ 0.85**; poster counts as hi-res when `naturalWidth ≥ 200`; drag threshold 6px; dead zone 20% of the radius.
- Reduced motion: everything still works; transitions become fades or jumps.
- Look and feel: use the `/frontend-design` and `/ui-ux-pro-max:design` skills for the poster frame, the flip and the pill.

## Review Focus

1. **A finished drag on the record must not count as a tap** (it would flip back to the poster mid-demo). Turning and releasing leaves the record showing. (Task 2/3 test `a drag on the record does not flip back to the poster`.)
2. **Back-spinning past the start must not build up hidden debt** on the artist page: spin back 280°, then forward 140°, and the reveal moves at once. (Task 4 test `back-spin past 0 does not store debt`.)
3. **Closing the bio mid-reveal and reopening it starts again from 0**, not from where it was left. (Task 4 test `reopening the bio starts the reveal from zero`.)
4. **Keyboard users can't drag:** Enter on the photo after the bio opens completes the reveal. (Task 4 test `keyboard completes the reveal`.)
5. **Short phone (360×640):** after the full reveal, the record stays inside the phone frame and the bio text ends above the stamp. (Task 4 test `fits a 360x640 phone`.)

---

### Task 1: disc-math, drop slide, add reveal progress

**Files:**
- Modify: `js/lib/disc-math.js`
- Test: `tests/unit/disc-math.test.mjs`

**Interfaces:**
- Produces: `export const REVEAL_DEG = 540;` and `export function revealProgress(deg: number, total = REVEAL_DEG): number`, which clamps `deg / total` to `[0, 1]`. `slideToDeg` is removed.

- [ ] **Step 1: Write the failing tests.** Delete the `slideToDeg` test and its import. Add:

```js
import { REVEAL_DEG, revealProgress } from '../../js/lib/disc-math.js';
test('full reveal is one and a half turns', () => assert.equal(REVEAL_DEG, 540));
test('revealProgress clamps to 0..1', () => {
  assert.equal(revealProgress(0), 0);
  assert.equal(revealProgress(270), 0.5);
  assert.equal(revealProgress(-90), 0);
  assert.equal(revealProgress(900), 1);
  assert.equal(revealProgress(50, 100), 0.5);
});
```

- [ ] **Step 2: Run** `npm run test:unit`. Expected: FAIL (`REVEAL_DEG` is not exported).
- [ ] **Step 3: Implement** `REVEAL_DEG` and `revealProgress` in `js/lib/disc-math.js`, and remove `slideToDeg`.
- [ ] **Step 4: Run** `npm run test:unit`. Expected: all pass.
- [ ] **Step 5: No commit.** Leave the changes in the working tree.

### Task 2: Generic spin-drag, with disc-scrub on top

**Files:**
- Create: `js/components/spin-drag.js`
- Modify: `js/components/disc-scrub.js` (rewrite as a thin wrapper)
- Test: `tests/e2e/disc-scrub.spec.js` (existing angle-mode tests must keep passing; the slide-mode tests are replaced in Task 3)

**Interfaces:**
- Produces:
  - `attachSpin({ surface, rotor, onGrab = () => {}, onTurn = (deltaDeg) => {}, onRelease = () => {}, onTap = () => {}, guard = () => true }) → detach()`.
    - `surface` receives the pointer events, and `rotor`'s bounding box gives the centre.
    - It follows one pointer. Before the 6px threshold, deltas accumulate; on grab it calls `setPointerCapture`, then `onGrab()`, then `onTurn(accumulated)`. After that, `onTurn(delta)` fires per move (0 inside the 20% dead zone).
    - `onTap()` fires on `pointerup` (not `pointercancel`) when no grab happened. `onRelease()` fires when a grab ends.
    - If `guard()` returns false mid-drag, the drag ends (release, no tap). A mouse with `buttons === 0` ends it too.
    - It blocks `dragstart`. `detach()` removes listeners and ends any drag.
  - `attachDiscScrub({ screen, surface, rotor, duration, songId, onGrab, onRelease, onTap }) → detach()`. Angle mode only; the `mode` parameter is removed. It keeps today's behaviour: `np.hold()` on grab and `np.release()` on release; `is-scrubbing` on `screen`; `--scrub-r` on `rotor` accumulated across drags; `np.seek(clampTime(startTime + degToSec(dragDeg), duration))`; `guard = () => np.current() === songId`.

- [ ] **Step 1: Implement `attachSpin`** by moving the pointer logic (down/move/up/end, threshold, dead zone, capture, `dragstart`) out of today's `disc-scrub.js`. Add `onTap` and `guard`.
- [ ] **Step 2: Rewrite `attachDiscScrub`** on top of `attachSpin`. Remove every slide-mode branch, and the `slideToDeg` and `radius()` code.
- [ ] **Step 3: Temporarily point `player.js` at the new signature.** Drop `mode`. For large covers, keep the record wired as today until Task 3 replaces it, or skip the large-cover branch. Either is fine, because Task 3 rewrites this block.
- [ ] **Step 4: Run** `npx playwright test tests/e2e/disc-scrub.spec.js --project=mobile -g "thumb-cover record|scrub edge cases"`. Expected: PASS (behaviour unchanged).
- [ ] **Step 5: No commit.**

### Task 3: Player, poster first with tap to show the record

**Files:**
- Modify: `js/screens/player.js` (cover block in `render`, scrub/hint wiring in `enter`)
- Modify: `css/screens/player.css` (replace the `.ticket-cover--sleeve` / `.disc-reveal` / `.is-disc-out` rules; keep `.vinyl-label` rules)
- Test: `tests/e2e/player.spec.js`, `tests/e2e/disc-scrub.spec.js`, `tests/e2e/motion.spec.js`

**Interfaces:**
- Consumes: `attachDiscScrub` from Task 2 (with `onTap`).
- Produces this DOM, used by the tests:

```
.ticket-cover[.is-record][.is-hires]
  button.cover-face.cover-face--poster  aria-pressed="false" aria-label="Show record"
    img.poster-blur (aria-hidden; same src, blurred & scaled backdrop)
    img.cover-img (the art; alt "<title> cover art", draggable=false)
  div.cover-face.cover-face--record
    div.vinyl-label  role="button" tabindex="0" aria-label="Show poster"  (vinylSVG({label: cover, size: 301}))
  .disc-hint (optional)
```

- **Behaviour:**
  - `.is-hires` is set at render when `coverQuality === 'large'`, then corrected on `img` load by `naturalWidth >= 200`. Hi-res posters show the art full-bleed with no blur. Low-res posters show the blurred backdrop filling the square, a thin gold frame, and the sharp art centred at no more than 2× its natural size, with a drop shadow.
  - Tapping the poster adds `.is-record`, sets the poster's `aria-pressed="true"` and moves focus to `.vinyl-label`.
  - `onTap` on the record (and Enter/Space on `.vinyl-label`) removes `.is-record` and moves focus back to the poster.
  - The inactive face is `visibility: hidden; pointer-events: none`. The swap is a quick flip/scale cross-fade (about 0.35s); under reduced motion it's a fade.
  - Every song opens on the poster. The state is not remembered between songs.
  - Hints: on enter, if the session key `musiq:poster-hint` is unset, show `Tap the cover to spin the record`. On the first switch to the record, remove it, and if `musiq:disc-hint` is unset, show `Spin the record to skip ahead` (removed on the first grab or after about 4.8s, as today).
  - The pencil and editor routes are unchanged.

- [ ] **Step 1: Update the tests to the new behaviour.** Add a helper to `disc-scrub.spec.js`: `const showRecord = page => page.locator('.cover-face--poster').click();`. Call it before every existing `turn(...)` on `.vinyl-label`, and before the `.vinyl-label` bounding-box reads. Replace these tests:
  - `player.spec.js` `thumb-quality song uses vinyl label…` → `every song opens on the poster`: for `maushi` and `woh`, `.cover-face--poster` is visible and `.vinyl-label` is hidden. `neelay`'s `.ticket-cover` has class `is-hires`; `maushi`'s does not.
  - New `tapping poster shows the record, tapping record shows the poster`: click the poster, so `.vinyl-label` is visible and the poster has `aria-pressed="true"`. Click `.vinyl-label`, so the poster is visible again and `.time-current` is still `0:00`.
  - New `a drag on the record does not flip back to the poster`: `showRecord`, `turn(..., 90)`, then expect `.ticket-cover` to have class `is-record`.
  - `disc-scrub.spec.js` `tap on record does not seek` stays, with `showRecord` first.
  - The `large-cover record` describe is replaced by `woh record scrubs like the others`: `showRecord`, `turn(page, page.locator('.vinyl-label'), 360)`, then expect `.time-current` to match `/^0:(29|30)$/`.
  - Hint describe: first visit shows `.disc-hint` with text `Tap the cover to spin the record`; after `showRecord`, `.disc-hint` has text `Spin the record to skip ahead`; a second song shows no hint; the hint is removed on the first drag.
  - `motion.spec.js` `record stops spinning…`: click the poster and wait 500ms before `boundingBox()`.
- [ ] **Step 2: Run** `npx playwright test tests/e2e/player.spec.js tests/e2e/disc-scrub.spec.js --project=mobile`. Expected: the new and changed tests FAIL.
- [ ] **Step 3: Implement** the DOM, behaviour and CSS above in `player.js` and `player.css`. Delete the slide-out CSS.
- [ ] **Step 4: Run** `npx playwright test tests/e2e/player.spec.js tests/e2e/disc-scrub.spec.js --project=mobile && npx playwright test tests/e2e/motion.spec.js --project=motion -g "record stops"`. Expected: PASS.
- [ ] **Step 5: Visual check.** `node tools/shoot.mjs` (or Playwright screenshots) of `#player/neelay` and `#player/dilbar` at 412×917, both faces. The Dilbar poster must look deliberate (blur, frame, sharp art), not stretched.
- [ ] **Step 6: No commit.**

### Task 4: Artist page, spin to reveal

**Files:**
- Modify: `js/screens/artist.js` (`render` adds the pill; `enter` re-times the timeline and adds the spin controller)
- Modify: `css/screens/artist.css` (`.vinyl` becomes the touch surface; `.spin-hint` pill; responsive checks)
- Test: `tests/e2e/artist.spec.js`, `tests/e2e/motion.spec.js`

**Interfaces:**
- Consumes: `attachSpin` (Task 2); `REVEAL_DEG`, `revealProgress` (Task 1); `np.getEngine().tick()`, `haptic` (existing).
- Produces: `data-reveal` on `.screen-artist`, an integer `0…100` (`Math.round(progress*100)`), set on every change and reset to `0` on close. It's the test hook.

- **Timeline (one `tl`, paused):**
  - Existing steps up to the record's arrival stay as they are. Add the label `spin` at 1.05.
  - Then, relative to `spin`: `.bio-bg--flat` +0 (.35), `.bio-bg--grad` +.35 (.45), `.bio-panel` scaleY +.4 (.6), `.bio-text` clip +.75 (1.1). Add the label `revealed` at the end of the text tween.
  - The stamp tween starts at `revealed` (moved from 2.3) and fires its `haptic(20)` on complete as today.
  - **Stage ticks:** when the time crosses the start of the flat, gradient, panel or text tweens going forward while dragging, call `np.getEngine().tick()` and `haptic(5)`.

- **Controller state:** `deg` (0…REVEAL_DEG), `done` (bool), `rot` (record angle).
  - **openBio:** play the timeline to `spin` (`tl.tweenTo('spin')`; under reduced motion `tl.time(tl.labels.spin)`). Reset `deg = 0`, `done = false`, `data-reveal = 0`, and add `.is-spin-ready` (shows the pill). The idle spin no longer starts here.
  - **onTurn(d):** ignored unless `open && !done`. `deg = REVEAL_DEG * revealProgress(deg + d)`, then `rot += d`, then `gsap.set(vinylDisc, { rotation: rot })`, then `tl.time(spin + p * (revealed - spin))`, update `data-reveal`, remove `.is-spin-ready`. If `p >= 0.85`, call `complete()`.
  - **complete():** `done = true`, `data-reveal = 100`, then `tl.play()` (reduced motion: `tl.progress(1)`), then start the idle spin (`gsap.to(vinylDisc, { rotation: '+=360', duration: 3.2, ease: 'none', repeat: -1 })`, not under reduced motion).
  - **Photo click while open and not done:** `complete()` (keyboard path).
  - **closeBio:** as today (reverse at 1.8×; `onReverseComplete` resets). Also reset `deg`, `rot`, `done` and `data-reveal`, and remove `.is-spin-ready`.
  - **Surface:** `attachSpin({ surface: q('.vinyl'), rotor: vinylDisc, onTurn, onGrab })`. `onGrab` kills the opening `tweenTo('spin')` tween if it's still running and snaps to `spin`, so a fast finger never fights the intro. `.vinyl` gets `touch-action: none; cursor: grab;` and stays `aria-hidden`.

- **Pill:** `span.spin-hint` with text `Spin the record`, placed by the curved arrow, visible only under `.screen-artist.is-spin-ready`. Mint border pill, matching the player's `.disc-hint` style, with a gentle pulse that's off under reduced motion.

- [ ] **Step 1: Write the failing tests** in `artist.spec.js`. Add a helper that spins on the visible right half of the record:

```js
// Clockwise strokes from 20° to 160° (or back, for negative) around the record's centre.
async function spin(page, degrees) {
  const b = await page.locator('.vinyl-disc').boundingBox();
  const cx = b.x + b.width / 2, cy = b.y + b.height / 2, r = b.width / 2 * 0.75;
  const at = d => [cx + r * Math.sin(d * Math.PI / 180), cy - r * Math.cos(d * Math.PI / 180)];
  let left = Math.abs(degrees); const dir = Math.sign(degrees);
  while (left > 0) {
    const sweep = Math.min(140, left), [a, z] = dir > 0 ? [20, 20 + sweep] : [160, 160 - sweep];
    await page.mouse.move(...at(a)); await page.mouse.down();
    for (let k = 1; k <= 14; k++) await page.mouse.move(...at(a + (z - a) * k / 14));
    await page.mouse.up(); left -= sweep;
  }
}
const reveal = page => page.locator('[data-screen="artist"]').getAttribute('data-reveal').then(Number);
```

  Tests:
  - Replace `photo opens bio with stamp and chevron; chevron returns`: after the photo click, `is-bio` is set, the chevron is visible, `.spin-hint` is visible with text `Spin the record`, `reveal` is `0`, and `.city-stamp` is not visible. The chevron returns as before.
  - `spinning reveals the card bit by bit`: `spin(140)` gives `reveal` between 20 and 32 and `.bio-panel` visible. `spin(-70)` lowers `reveal` but keeps it above 0.
  - `spinning far enough completes the reveal`: `spin(470)` gives `reveal` `100`, and `.city-stamp` visible with text `NAVI MUMBAI`.
  - `back-spin past 0 does not store debt`: `spin(-280)`, then `spin(140)`, gives `reveal` above 20.
  - `reopening the bio starts the reveal from zero`: `spin(140)`, chevron, wait for `is-bio` to go, photo click, then `reveal` is `0`.
  - `keyboard completes the reveal`: photo click, then `page.locator('.artist-photo').press('Enter')`, gives `reveal` `100` and a visible stamp.
  - `fits a 360x640 phone` (`test.use({ viewport: { width: 360, height: 640 } })` in its own describe): open and keyboard-complete. Then `.vinyl-disc`'s right edge ≤ `#phone`'s right edge, and `.bio-text`'s bottom ≤ `.city-stamp-wrap`'s top + 30 (the stamp may overlap the panel's empty corner, not the text).
  - Update `Azadi Records link → coming soon` to complete the reveal (Enter on the photo) before clicking the link.
  - `motion.spec.js` `artist bio storyboard…`: after the photo click wait 1200ms, `spin(page, 470)` (copy the helper), wait 1200ms, then expect `.city-stamp` visible. Chevron and no-errors stay as they are.
- [ ] **Step 2: Run** `npx playwright test tests/e2e/artist.spec.js --project=mobile`. Expected: the new tests FAIL.
- [ ] **Step 3: Implement** the timeline re-timing, controller, pill and CSS above.
- [ ] **Step 4: Run** `npx playwright test tests/e2e/artist.spec.js tests/e2e/flows.spec.js --project=mobile && npx playwright test tests/e2e/motion.spec.js --project=motion`. Expected: PASS.
- [ ] **Step 5: Visual check.** Screenshots at 412×917 and 360×640: bio opened (pill showing), mid-spin (~50%), and complete. Compare against `Screenshots/Artist discovery-6…9.png` and the WhatsApp reference `7.09.46 PM (1).jpeg`.
- [ ] **Step 6: No commit.**

### Task 5: Full verification

**Files:** none new (fix whatever breaks).

- [ ] **Step 1: Run** `npm test`. Expected: all unit tests and all Playwright projects pass.
- [ ] **Step 2: Grep** for leftovers: `grep -rn "slideToDeg\|disc-reveal\|is-disc-out\|ticket-cover--sleeve\|mode: '" js css tests` returns nothing.
- [ ] **Step 3: Report** to the student, with screenshots of the player (poster and record) and the artist reveal. No commit.
