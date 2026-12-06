// Overlays (drawer, share sheet, bio mode) get their own history entry so the
// browser/phone back button closes them instead of leaving the screen.

let active = null;        // close callback of the open overlay
let afterBack = null;     // runs once the overlay's history entry has been popped

let opener = null;        // element that had keyboard focus when the overlay opened

// `focus`: element to move keyboard focus into. Only done for keyboard users, so a tap
// on a phone never pops the on-screen keyboard; focus goes back to the opener on close.
export function openOverlay(close, { focus = null } = {}) {
  if (active) dismissActive();
  active = close;
  const el = document.activeElement;
  opener = el && el !== document.body && el.matches(':focus-visible') ? el : null;
  if (opener && focus) requestAnimationFrame(() => focus.focus({ preventScroll: true }));
  history.pushState({ overlay: true }, '');
}

function restoreFocus() {
  const el = opener;
  opener = null;
  if (el?.isConnected) el.focus({ preventScroll: true });
}

// Esc closes whatever overlay is open (drawer, share sheet, artist bio).
window.addEventListener('keydown', e => {
  if (e.key === 'Escape' && active) { e.preventDefault(); closeOverlay(); }
});

export function hasOverlay() {
  return active !== null;
}

// Close from the UI (scrim, close button, item tap). `then` runs after the
// history entry is consumed, so a following navigation never leaves a dead entry.
export function closeOverlay(then) {
  const fn = active;
  active = null;
  fn?.();
  restoreFocus();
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
  restoreFocus();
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
