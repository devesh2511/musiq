# Poster-first player + spin-to-reveal artist card (short design)

**Date:** 2026-12-06 · **Size:** small change · **Builds on:** `2026-12-06-disc-scrub-design.md`, `2026-12-06-musiq-web-demo-design.md`
**Source:** `Screenshots/text3.txt` + the three WhatsApp screenshots; reveal frames from `Artist discovery-6…9.png`.

## Intent
For the jury demo: every song opens on its big square poster, and a tap turns it into the spinning record. On Dizlaw's artist page, the jury spins the record and the artist card slowly appears under their finger. The feeling the student wants is **excitement**, with the card appearing **slowly as they spin**.

## Goals / non-goals / anti-goals
- **Goals:** poster first for all 11 songs; tap poster ↔ record; record drag still scrubs the song; the artist reveal is driven continuously by the spin; responsive down to 360×640.
- **Non-goals:** new cover art; changes to other screens; momentum or flinging.
- **Anti-goals:** blurry, broken-looking posters; the card snapping shut when the finger lifts mid-reveal; a tap on the record accidentally counting as a scrub, or a scrub counting as a tap.

## Approaches (decided)
- **Artist page.** Picked: keep the existing GSAP reveal timeline (built from the Figma frames) and drive its `progress()` from the accumulated record rotation, reusing `disc-math.js` (`angleAt` / `angleDelta`). Rejected: rebuilding the reveal from scratch (same result, more risk) and fixed reveal steps (loses the slow, continuous feel).
- **Player.** One sensible way: a single poster component for every song, tapped to toggle to the record, which keeps the existing angle-mode `attachDiscScrub`. The old "drag Woh/Neelay's cover to slide the record out" (slide mode) is removed, because tapping replaces it.

## Behaviour
### Player
1. Every song rests on the **poster**, at the existing `--cover` size.
   - Large covers (Woh, Neelay): shown as today.
   - Thumb covers (9 songs, ~50px): *Call:* the cover is shown sharp at its native size, centred on a blurred, enlarged copy of itself inside a thin gold frame, so it looks deliberate. If the art file is ever replaced with a big image (`naturalWidth ≥ 200`), it shows full-bleed automatically with no code change.
2. **Tap poster → record** (the existing `vinylSVG` with the cover as its label); **tap record → poster**. *Call:* the transition is a quick flip/scale cross-fade (a fade under reduced motion). The poster is a `button` with `aria-pressed` and the label "Show record"/"Show poster".
3. Dragging the record scrubs the song, exactly as the disc-scrub design describes (6px threshold; a tap below the threshold toggles back to the poster). The poster itself doesn't scrub.
4. The one-time hint changes to "Tap the cover to spin the record". Once the record is showing, the existing scrub hint ("Spin the record to skip ahead") appears the first time.

### Artist page (Dizlaw)
1. Tapping the photo still opens the bio: the photo slides left and the record rolls in with the curved arrow (timeline up to ~frame 6). *Call:* a small pill, "Spin the record", pulses by the arrow. The card stays hidden.
2. **Spin drives the rest of the timeline.** Clockwise rotation moves the reveal forward and counter-clockwise moves it back: magenta background → gradient → maroon card grows down → bio text rolls in line by line. *Call:* **540° (1.5 turns)** goes from the record's arrival to the full reveal. The record visibly rotates under the finger. A soft tick/haptic fires as each stage starts.
3. **Payoff:** *Call:* at **≥85%**, the reveal auto-completes (it tweens to the end) and the NAVI MUMBAI stamp slams in with `haptic(20)`. After that the record keeps idly spinning, and further spinning does nothing.
4. Letting go below 85% leaves the reveal where it is (no snap back). The chevron closes the bio (reverse, as today).
5. **Reduced motion:** the reveal still follows the spin, without the idle spin or the auto-complete tween (it jumps to the end).
6. **Accessibility:** *Call:* once the bio is open, pressing Enter/Space on the photo again completes the reveal, so keyboard and screen-reader users aren't stuck needing a drag. The bio text is always in the DOM.
7. **Responsive:** the photo, record and card scale with the container (`cqw`/`cqh`). The existing short-phone container query stays and is checked at 360×640 and 412×917.

## Where it lives (builder's call on details)
- `js/screens/player.js`, `css/screens/player.css`: the poster/record toggle. Remove slide mode from `disc-scrub.js` (and `slideToDeg` if unused).
- `js/screens/artist.js`, `css/screens/artist.css`: the spin controller. A pure helper `revealProgress(deg, total)` in `disc-math.js`, unit tested.
- Skills for look and feel: `/frontend-design`, `/ui-ux-pro-max:design`.

## Tests
- **Unit:** `revealProgress` (clamp 0…1, back-spin reduces it).
- **E2E:** every song opens on the poster; tapping toggles record ↔ poster; dragging the record scrubs time; on the artist page, opening the bio then spinning clockwise increases the card's reveal, spinning back reduces it, and passing the threshold shows the stamp.
- Update existing tests that expected the record-first layout or slide mode.

## Constraints
No commits (student's instruction). No new dependencies.
