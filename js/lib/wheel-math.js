// Genre wheel geometry. Degrees, clockwise positive; slice 0 starts at 12 o'clock
// (where the pointer is). A slice is "under the pointer" when its centre is at 0°.
export const SLICE_DEG = 45;

export const sliceCenter = i => i * SLICE_DEG + SLICE_DEG / 2;

const mod = (a, n) => ((a % n) + n) % n;

export function indexUnderPointer(rotation) {
  return Math.floor(mod(-rotation, 360) / SLICE_DEG) % 8;
}

// Smallest rotation ≥ from + extraTurns·360 that puts slice i's centre under the pointer.
export function rotationFor(i, fromRotation, extraTurns = 0) {
  const target = mod(-sliceCenter(i), 360);
  const min = fromRotation + extraTurns * 360;
  return min + mod(target - min, 360);
}

// Faster flicks spin more turns.
export function flickTurns(velocityDegPerSec) {
  const turns = Math.round(Math.abs(velocityDegPerSec) / 600);
  return Math.min(6, Math.max(2, turns));
}
