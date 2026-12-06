# Disc Scrub Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** On the ticket player, turning the record with a finger moves the song (time, progress bar, lyrics) forward or back.

**Architecture:** A pure `disc-math` module turns pointer movement into degrees and degrees into seconds. A small drag controller (`disc-scrub.js`) handles pointer events, rotates the record and calls `np.seek()`. The player's existing rAF `tick()` already redraws the time, progress and lyrics from the clock, so it only learns a "scrubbing" flag (instant lyric scroll plus a tick per new line).

**Tech Stack:** Vanilla ES modules, CSS, Web Audio (existing `BeatEngine`), `node --test`, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-06-disc-scrub-design.md`

## Global Constraints
- **No git commits.** The student said "do not commit anything, just make code changes". Skip every commit step.
- No new dependencies. No GSAP plugins. GSAP stays optional (`window.gsap` may be absent).
- One full turn = **30 seconds**. Clockwise / drag right = forward.
- Clamp the scrubbed time to `0 … duration − 1` so a drag never fires auto-advance (`now-playing.js` advances when `elapsed >= duration`).
- Resting layout of the player must not change. The existing range slider stays the accessible seek control, and the record stays `aria-hidden`.
- Respect `REDUCED` from `js/lib/motion.js`: the Woh/Neelay record fades in, without sliding.
- Use `/frontend-design` and `/ui-ux-pro-max:design` guidance for the slide-out, hint and feel.

## Review Focus
1. **A tap on the record/cover without movement** must not seek or reveal anything. There's a 6px threshold, and pointer capture starts only after it (as on the wheel). Test in Task 2.
2. **Turning across 6 o'clock** (atan2 jumps from +180 to −180) must not jump the song by half a turn. `angleDelta` wraps. Unit test in Task 1.
3. **Dragging past the end while playing** must not auto-advance to the next song mid-drag. The clamp keeps `duration − 1`. Test in Task 2.
4. **A second finger** while one is already dragging is ignored (track the first `pointerId` only). `pointercancel` releases like `pointerup`. Covered by implementation in Task 2; the reviewer checks it.
5. **Leaving the screen mid-drag** (back, prev/next) leaves no listeners and no stuck `is-scrubbing` class. The detach goes into `el._cleanup`. The reviewer checks it.

---

### Task 1: `disc-math` pure module

**Files:**
- Create: `js/lib/disc-math.js`
- Test: `tests/unit/disc-math.test.mjs`

**Interfaces:**
- Produces:
  - `SECONDS_PER_TURN = 30`
  - `angleAt(x, y, cx, cy) → deg`: 0° at 12 o'clock, clockwise positive (same formula as `search.js:173`).
  - `angleDelta(fromDeg, toDeg) → deg` in `(-180, 180]`.
  - `slideToDeg(dxPx, radiusPx) → deg`: arc length to angle, `dx / r · 180/π`.
  - `degToSec(deg) → sec`: `deg / 360 · SECONDS_PER_TURN`.
  - `clampTime(sec, duration) → sec`: within `[0, max(0, duration − 1)]`.

- [ ] **Step 1: Write the failing tests** in `tests/unit/disc-math.test.mjs` (style of `wheel-math.test.mjs`):
  - `angleAt`: `(50,0,50,50) → 0`, `(100,50,50,50) → 90`, `(0,50,50,50) → -90`.
  - `angleDelta(170, -170) === 20`, `angleDelta(-170, 170) === -20`, `angleDelta(10, 40) === 30`, `angleDelta(0, 180) === 180`.
  - `degToSec(360) === 30`, `degToSec(45) === 3.75`, `degToSec(-90) === -7.5`.
  - `slideToDeg(Math.PI * 100, 100) ≈ 180` (within 1e-9).
  - `clampTime(-3, 120) === 0`, `clampTime(500, 120) === 119`, `clampTime(42.5, 120) === 42.5`, `clampTime(5, 0) === 0`.
- [ ] **Step 2: Run** `node --test tests/unit/disc-math.test.mjs`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement** `js/lib/disc-math.js` with the signatures above.
- [ ] **Step 4: Run** `npm run test:unit`. Expected: all pass.

### Task 2: Drag controller + thumb-cover records (mode `angle`)

**Files:**
- Create: `js/components/disc-scrub.js`
- Modify: `js/screens/player.js` (`enter()`: attach; `tick()`: scrubbing-aware lyric scroll; `_cleanup`: detach)
- Modify: `css/screens/player.css` (`.vinyl-label` rule block)
- Test: `tests/e2e/disc-scrub.spec.js`

**Interfaces:**
- Consumes: Task 1 exports. `np.elapsed()`, `np.seek(sec)` from `js/lib/now-playing.js`.
- Produces:
  ```js
  // Returns detach(). Adds `is-scrubbing` to `screen` while a real drag is in progress.
  attachDiscScrub({
    screen,            // .screen-player element
    surface,           // element the finger goes down on
    rotor,             // element whose --scrub-r (deg) the drag sets
    mode,              // 'angle' (turn around rotor centre) | 'slide' (horizontal dx)
    duration,          // song seconds
    onGrab = () => {}, // after the 6px threshold is crossed (Task 3 reveals the record here)
    onRelease = () => {},
  }) => () => void
  ```
- Behaviour: on `pointerdown`, remember `pointerId`, the start point and `startTime = np.elapsed()`. On `pointermove` for that pointer, once movement exceeds 6px, `setPointerCapture`, add `is-scrubbing`, call `onGrab`. Then accumulate degrees (`angleDelta` of `angleAt` around the rotor's bounding-rect centre for `angle`; `slideToDeg(dx since last move, rotorRect.width / 2)` for `slide`). Set `rotor.style.setProperty('--scrub-r', total + 'deg')` with the running total kept across drags (the record never snaps back), and `np.seek(clampTime(startTime + degToSec(dragDeg), duration))`. On `pointerup` or `pointercancel`, remove the class and call `onRelease`. `touch-action: none` on `surface`.

- [ ] **Step 1: Write failing e2e tests** in `tests/e2e/disc-scrub.spec.js` (mobile project). Helper `turn(page, locator, degrees)`: mouse down at 12 o'clock on the element's bounding box radius × 0.8, then move along the arc in 10° steps to `degrees` (negative = counter-clockwise), then mouse up.
  - `turning maushi record forward advances time and lyric`: `/#player/maushi`, read active lyric index, `turn(+270)`. Expect `.time-current` to be `0:22` or `0:23` (270° = 22.5s), and the active lyric index to have changed.
  - `turning back rewinds`: `turn(+360)`, then `turn(-180)`. Expect `.time-current` `0:15`.
  - `cannot rewind past 0`: `turn(-180)`. Expect `0:00`.
  - `tap on record does not seek`: `.vinyl-label` click. Expect `0:00`, and `.screen-player` without `is-scrubbing`.
  - `scrubbing past the end while playing stays on the song`: `/#player/vaastara` (124s), press play, `turn(+1800)` (150s). Expect the URL still `#player/vaastara` and `.time-current` `2:03`.
- [ ] **Step 2: Run** `npx playwright test tests/e2e/disc-scrub.spec.js --project=mobile`. Expected: FAIL.
- [ ] **Step 3: Implement `disc-scrub.js`** per the interface.
- [ ] **Step 4: Wire into `player.js` `enter()`** for `coverQuality !== 'large'`: `surface = rotor = el.querySelector('.vinyl-label')`, `mode: 'angle'`. Put the detach into `el._cleanup`. In `tick()`, use `behavior: 'auto'` for lyric scroll when `el.classList.contains('is-scrubbing')`.
- [ ] **Step 5: CSS.** `.vinyl-label { transform: rotate(var(--scrub-r, 0deg)); touch-action: none; cursor: grab; }`. While `.is-scrubbing`: `cursor: grabbing`, and pause the inner `.vinyl-svg` spin animation (`animation-play-state: paused`) so the CSS spin and the finger rotation simply add up with no jump.
- [ ] **Step 6: Run** the spec and `npx playwright test tests/e2e/player.spec.js`. Expected: all pass.

### Task 3: Woh / Neelay record slides out from behind the cover (mode `slide`)

**Files:**
- Modify: `js/screens/player.js` (`render()` large-cover branch; `enter()` attach)
- Modify: `css/screens/player.css` (`.ticket-cover` block)
- Test: `tests/e2e/disc-scrub.spec.js`

**Interfaces:**
- Consumes: `attachDiscScrub` (Task 2), `vinylSVG({ label, size })` from `js/components/vinyl.js`. Pass `size: 300`; the size value is only used to make SVG ids unique, and 301 is taken by the thumb label.
- Produces: markup `.ticket-cover > .disc-reveal[aria-hidden=true] > .vinyl-svg` placed **before** the `img.cover-img` (behind it). The class `is-disc-out` goes on `.ticket-cover` while grabbed.

- [ ] **Step 1: Write failing e2e tests.**
  - `dragging woh cover reveals the record and advances time`: `/#player/woh`. Mouse down at the cover centre, move +157px to the right in 10 steps, and check `.ticket-cover` has `is-disc-out` before mouse up. With radius = cover width × 0.8 / 2 at 412px width, assert the computed seconds rather than a fixed time: read `.ticket-cover` width `w`, expected `sec = floor(157 / (w*0.4) * 180/π / 360 * 30)`, and `.time-current` equals `formatTime(sec)` ±1s. After mouse up, `is-disc-out` is gone.
  - `dragging left rewinds woh`: drag right 157px, then left 78px. Time is lower than after the first drag and > `0:00`.
  - `resting woh player unchanged`: `.disc-reveal` exists, and its opacity is `0` before any drag.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** Render `.disc-reveal` with `vinylSVG({ label: song.cover, size: 300 })` for large covers. In `enter()`, attach with `surface = .ticket-cover`, `rotor = .disc-reveal`, `mode: 'slide'`, `onGrab`/`onRelease` toggling `is-disc-out`.
- [ ] **Step 4: CSS.** `.ticket-cover { position: relative; touch-action: none; }`. `.disc-reveal`: absolute, same box as the cover, `opacity: 0`, behind the img, inner svg `transform: rotate(var(--scrub-r))`. `.is-disc-out`: cover `translateX(-13%) scale(.8)` and record `translateX(13%) scale(.8)`, record `opacity: 1`, `~.35s var(--ease-out)`. The two stay inside the ticket's inner width at the max 300px cover. Under `prefers-reduced-motion: reduce`, no transform transition, only an opacity fade.
- [ ] **Step 5: Run** the spec and `player.spec.js`. Expected: all pass (including `controls visible on small phone`).

### Task 4: Feedback tick + one-time hint

**Files:**
- Modify: `js/lib/audio.js` (add `BeatEngine#tick()`)
- Modify: `js/screens/player.js` (tick on lyric change while scrubbing; hint)
- Modify: `css/screens/player.css` (`.disc-hint`)
- Test: `tests/e2e/disc-scrub.spec.js`

**Interfaces:**
- Consumes: `np.getEngine()`, `haptic(ms)` from `js/lib/motion.js`.
- Produces: `BeatEngine#tick()`. It ensures the context, does nothing if `muted`, and plays a ~25ms soft click (short sine/noise blip at gain ≈ 0.08, straight to `master`, not to `bus`, so it works while paused). The hint markup is `.disc-hint` inside `.ticket-cover`, text exactly `Spin the record to skip ahead`, plus `icons.curvedArrow`. The storage key is `sessionStorage['musiq:disc-hint'] = '1'`.

- [ ] **Step 1: Write failing e2e tests.**
  - `hint shows once per session`: `/#player/maushi`, and `.disc-hint` is visible with that text. Then `/#player/shor` (same page, same session), and `.disc-hint` has count 0.
  - `hint hides on first drag`: fresh page `/#player/woh`, drag the cover. `.disc-hint` becomes hidden.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement the tick.** In `player.js` `tick()`, when the lyric index changes and the screen `is-scrubbing`, call `np.getEngine().tick()` and `haptic(5)`.
- [ ] **Step 4: Implement the hint.** Render it only if the session key is unset, and set the key at render. CSS: a small dark pill with a mint accent (toast language), positioned at the cover's lower edge, with `pointer-events: none` so it never blocks a grab. It fades in after ~1s (after the ticket entry) and auto-fades by ~4s (CSS animation, `forwards`). Remove it on `onGrab`. Under reduced motion it's a simple fade.
- [ ] **Step 5: Run the full suite** with `npm test`. Expected: all unit and e2e tests pass.
- [ ] **Step 6: Manual check.** Run `npm run serve`, then open `/#player/woh` and `/#player/maushi` in a mobile viewport. Turn the record: it shouldn't jump, the lyrics should follow, the tick should sound and go quiet on mute, and on release the record should tuck back in.
