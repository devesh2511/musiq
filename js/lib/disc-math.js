// Record-scrub geometry. Degrees, clockwise positive, 0° at 12 o'clock (same as the genre wheel).
// Turning the record clockwise moves the song forward.
export const SECONDS_PER_TURN = 30;

export const angleAt = (x, y, cx, cy) => (Math.atan2(x - cx, -(y - cy)) * 180) / Math.PI;

// Shortest signed turn from one angle to another, in (-180, 180].
export function angleDelta(from, to) {
  let d = (to - from) % 360;
  if (d > 180) d -= 360;
  if (d <= -180) d += 360;
  return d;
}

export const degToSec = deg => (deg / 360) * SECONDS_PER_TURN;

// Stop one second short of the end so a scrub never triggers auto-advance.
export const clampTime = (sec, duration) => Math.min(Math.max(0, sec), Math.max(0, duration - 1));

// Artist page: one and a half turns of the record reveals the whole artist card.
export const REVEAL_DEG = 540;
export const revealProgress = (deg, total = REVEAL_DEG) => Math.min(1, Math.max(0, deg / total));
