// Turn the record to move through the song. The record follows the finger exactly
// (no momentum); every move seeks the shared clock, so time, progress and lyrics follow.
import * as np from '../lib/now-playing.js';
import { angleAt, angleDelta, slideToDeg, degToSec, clampTime } from '../lib/disc-math.js';

const THRESHOLD = 6;     // px of movement before a press counts as a drag (taps stay taps)
const DEAD_ZONE = 0.2;   // near the record's centre the angle is meaningless; ignore movement there

export function attachDiscScrub({ screen, surface, rotor, mode, duration, songId, onGrab = () => {}, onRelease = () => {} }) {
  let id = null;            // the one pointer we follow; other fingers are ignored
  let grabbed = false;
  let start = null, last = null, centre = null, deadR = 0;
  let startTime = 0, dragDeg = 0;
  let total = 0;            // record angle, kept across drags so it never snaps back

  const radius = () => surface.getBoundingClientRect().width * 0.4;   // record is shown at 80% of the cover

  // Finish a drag. The clock runs again from wherever the finger left it.
  const end = () => {
    id = null;
    if (!grabbed) return;
    grabbed = false;
    total += dragDeg;
    np.release();
    screen.classList.remove('is-scrubbing');
    onRelease();
  };

  const down = e => {
    if (e.button > 0) return;
    if (id !== null && e.pointerId !== id) return;   // a second finger: ignore it
    if (id !== null) end();                          // same pointer again: we missed its "up"
    id = e.pointerId;
    grabbed = false;
    start = last = { x: e.clientX, y: e.clientY };
    const b = rotor.getBoundingClientRect();
    centre = { x: b.left + b.width / 2, y: b.top + b.height / 2 };
    deadR = (b.width / 2) * DEAD_ZONE;
    startTime = np.elapsed();
    dragDeg = 0;
  };

  const move = e => {
    if (e.pointerId !== id) return;
    if (e.pointerType === 'mouse' && e.buttons === 0) return end();   // released outside, before capture
    if (np.current() !== songId) return end();                        // the song changed under the finger
    const p = { x: e.clientX, y: e.clientY };
    const nearCentre = mode === 'angle' && (
      Math.hypot(p.x - centre.x, p.y - centre.y) < deadR || Math.hypot(last.x - centre.x, last.y - centre.y) < deadR);
    const d = mode === 'slide'
      ? slideToDeg(p.x - last.x, radius())
      : nearCentre ? 0 : angleDelta(angleAt(last.x, last.y, centre.x, centre.y), angleAt(p.x, p.y, centre.x, centre.y));
    last = p;
    dragDeg += d;
    if (!grabbed) {
      if (Math.hypot(p.x - start.x, p.y - start.y) < THRESHOLD) return;
      grabbed = true;
      surface.setPointerCapture?.(id);
      np.hold();                                    // a still finger keeps the song still
      screen.classList.add('is-scrubbing');
      onGrab();
    }
    rotor.style.setProperty('--scrub-r', `${total + dragDeg}deg`);
    np.seek(clampTime(startTime + degToSec(dragDeg), duration));
  };

  const up = e => { if (e.pointerId === id) end(); };

  const noDrag = e => e.preventDefault();   // no native image drag on desktop
  surface.addEventListener('pointerdown', down);
  surface.addEventListener('pointermove', move);
  surface.addEventListener('pointerup', up);
  surface.addEventListener('pointercancel', up);
  surface.addEventListener('dragstart', noDrag);

  return () => {
    surface.removeEventListener('pointerdown', down);
    surface.removeEventListener('pointermove', move);
    surface.removeEventListener('pointerup', up);
    surface.removeEventListener('pointercancel', up);
    surface.removeEventListener('dragstart', noDrag);
    end();
  };
}
