# Disc scrub: turn the record to move through the song (short design)

**Date:** 2026-12-06 · **Size:** small change · **Builds on:** `2026-12-06-musiq-web-demo-design.md` §6.10 (ticket player)

## Intent
On the ticket player, the student wants a juror to put a finger on the record and turn it: forward moves the song (progress bar, time, lyrics) forward, backward rewinds. It is **a nicer way to jump to a part of the song**, not DJ scratching: no scratch sound, no fling momentum. The song goes exactly where the finger puts it.

## Goals / non-goals / anti-goals
- **Goals:** works on every song in the player; lyrics follow live while turning; feels direct and smooth on a mid-range phone, with touch and mouse.
- **Non-goals:** scratch audio, pitch/tempo bending, momentum after release, changes to any other screen.
- **Anti-goals:** changing the student's resting player layout; the record jumping or snapping when grabbed; a drag accidentally triggering auto-advance to the next song.

## Approaches (decided)
- A. Only songs that already show a record get the drag. Picked, together with C.
- B. Record always peeking out behind the large cover. Rejected because it changes the ticket layout.
- C. On Woh and Neelay (large covers), pressing and dragging the cover slides a record out from behind it. Picked.
- **Build:** hand-written pointer events, in the same pattern as the genre wheel (`js/screens/search.js`). The maths goes in a pure module with unit tests, like `wheel-math.js`. GSAP Draggable was rejected: it isn't vendored, and it would add a second drag style to the app. Seek-on-release was rejected because the lyrics wouldn't move while turning.

## Behaviour
1. **Thumb-cover songs (9 songs, record already shown):** drag the record itself. Its rotation follows the finger's angle around the record's centre (atan2, as on the wheel). When grabbed, the record keeps its current angle (CSS spin paused, angle read and handed to JS). There's no jump. On release it carries on spinning from there if the song is playing.
2. **Woh and Neelay (large covers):** press and drag on the cover. After a ~6px movement threshold, a record (the existing `vinylSVG`, cover as label) slides out from behind the cover. Everything stays inside the ticket, and nothing else on the ticket moves. **Drag right = forward, left = back**; horizontal distance becomes rotation along the record's edge. Release, and the record tucks back behind the cover. *Call:* a horizontal drag rather than an angle drag here, because the finger starts on the cover, not the record. The exact slide choreography (how far out, whether the cover shifts or shrinks slightly) is the builder's call within the "stays inside the ticket" rule.
3. **Rate:** *Call:* **one full turn = 30 seconds** of song. That's about one lyric line (4 s) per 45°, so a whole song is 4–10 turns.
4. **Through the existing clock:** every move calls `np.seek()`. The progress bar, timer and lyrics already read that clock, so they follow. While dragging, lyric scrolling is instant, then smooth again after release. Clamp to `0 … duration − 1` so a drag never fires auto-advance.
5. **Playback:** if playing, the beat keeps playing (no stop/restart stutter) and the position follows the finger. If paused, it stays paused and just moves position.
6. **Feedback:** *Call:* a soft tick each time a new lyric line comes up while dragging (Web Audio, respects mute), plus a 5 ms vibration where supported (Android).
7. **Hint:** *Call:* a small one-time pill (once per session, via `sessionStorage`), "Spin the record to skip ahead", with a curved arrow next to the record/cover. It appears after the ticket's entry animation and fades after ~3 s or on the first drag.
8. **Reduced motion:** the record fades in instead of sliding. Scrubbing still works.
9. **Accessibility:** the existing range slider stays the keyboard and screen-reader seek control. The record stays `aria-hidden`. `touch-action: none` on the drag surface only.

## Where it lives (builder's call on details)
`js/lib/disc-math.js` (angle delta with ±180° wrap, degrees→seconds, clamp; unit tested), a small drag controller in `js/components/` wired into `js/screens/player.js`, and styles in `css/screens/player.css`. Use the `/frontend-design` and `/ui-ux-pro-max:design` skills for the slide-out, hint and feel.

## Tests
Unit: `disc-math`. E2E (Playwright): dragging a thumb song's record forward advances the time and the active lyric; dragging back rewinds; clamps at 0; dragging Woh's cover reveals the record and advances the time.

## Constraints
No commits (student's instruction). No new dependencies.
