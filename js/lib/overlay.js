// Overlays (drawer, share sheet, bio mode) get their own history entry so the
// browser/phone back button closes them instead of leaving the screen.

let active = null;        // close callback of the open overlay
let afterBack = null;     // runs once the overlay's history entry has been popped

export function openOverlay(close) {
  if (active) dismissActive();
  active = close;
  history.pushState({ overlay: true }, '');
}

export function hasOverlay() {
  return active !== null;
}

// Close from the UI (scrim, close button, item tap). `then` runs after the
// history entry is consumed, so a following navigation never leaves a dead entry.
export function closeOverlay(then) {
  const fn = active;
  active = null;
  fn?.();
  if (history.state && history.state.overlay) {
    afterBack = then || null;
    history.back();
  } else {
    then?.();
  }
}

function dismissActive() {
  const fn = active;
  active = null;
  fn?.();
}

window.addEventListener('popstate', () => {
  if (afterBack) {
    const fn = afterBack;
    afterBack = null;
    fn();
    return;
  }
  if (active) dismissActive();   // user pressed back with an overlay open
});
