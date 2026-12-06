// Turn-a-record pointer handling, shared by the player's scrub and the artist page's reveal.
// Follows one finger, reports how far it turned around the rotor's centre (degrees,
// clockwise positive), and tells a tap from a drag.
import { angleAt, angleDelta } from '../lib/disc-math.js';

const THRESHOLD = 6;     // px of movement before a press counts as a drag (taps stay taps)
const DEAD_ZONE = 0.2;   // near the centre the angle is meaningless; ignore movement there

export function attachSpin({
  surface, rotor,
  onGrab = () => {}, onTurn = () => {}, onRelease = () => {}, onTap = () => {},
  guard = () => true,
}) {
  let id = null;            // the one pointer we follow; other fingers are ignored
  let grabbed = false;
  let start = null, last = null, centre = null, deadR = 0;
  let pending = 0;          // degrees turned before the threshold, handed over on grab

  const end = () => {
    id = null;
    if (!grabbed) return;
    grabbed = false;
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
    pending = 0;
  };

  const move = e => {
    if (e.pointerId !== id) return;
    if (e.pointerType === 'mouse' && e.buttons === 0) return end();   // released outside, before capture
    if (!guard()) return end();
    const p = { x: e.clientX, y: e.clientY };
    const nearCentre = Math.hypot(p.x - centre.x, p.y - centre.y) < deadR
      || Math.hypot(last.x - centre.x, last.y - centre.y) < deadR;
    const d = nearCentre ? 0 : angleDelta(angleAt(last.x, last.y, centre.x, centre.y), angleAt(p.x, p.y, centre.x, centre.y));
    last = p;
    if (!grabbed) {
      pending += d;
      if (Math.hypot(p.x - start.x, p.y - start.y) < THRESHOLD) return;
      grabbed = true;
      surface.setPointerCapture?.(id);
      onGrab();
      onTurn(pending);
      return;
    }
    onTurn(d);
  };

  const up = e => {
    if (e.pointerId !== id) return;
    const tap = !grabbed && e.type === 'pointerup';
    end();
    if (tap) onTap();
  };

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
