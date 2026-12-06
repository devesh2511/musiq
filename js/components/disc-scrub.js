// Turn the record to move through the song. The record follows the finger exactly
// (no momentum); every move seeks the shared clock, so time, progress and lyrics follow.
import * as np from '../lib/now-playing.js';
import { degToSec, clampTime } from '../lib/disc-math.js';
import { attachSpin } from './spin-drag.js';

export function attachDiscScrub({ screen, surface, rotor, duration, songId, onGrab = () => {}, onRelease = () => {}, onTap = () => {} }) {
  let startTime = 0, dragDeg = 0;
  let total = 0;            // record angle, kept across drags so it never snaps back

  return attachSpin({
    surface, rotor, onTap,
    guard: () => np.current() === songId,          // the song changed under the finger
    onGrab: () => {
      startTime = np.elapsed();
      dragDeg = 0;
      np.hold();                                    // a still finger keeps the song still
      screen.classList.add('is-scrubbing');
      onGrab();
    },
    onTurn: d => {
      dragDeg += d;
      rotor.style.setProperty('--scrub-r', `${total + dragDeg}deg`);
      np.seek(clampTime(startTime + degToSec(dragDeg), duration));
    },
    onRelease: () => {
      total += dragDeg;
      np.release();                                 // the clock runs again from wherever the finger left it
      screen.classList.remove('is-scrubbing');
      onRelease();
    },
  });
}
