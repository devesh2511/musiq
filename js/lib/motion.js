// Shared motion settings. Every showpiece animation checks REDUCED first.
export const REDUCED = typeof matchMedia === 'function'
  && matchMedia('(prefers-reduced-motion: reduce)').matches;

export const EASE = { out: 'power3.out', spring: 'back.out(1.6)', inOut: 'power2.inOut' };
export const DUR = { fast: 0.18, base: 0.28, slow: 0.6 };

// Short haptic tick for confirmations only (no-op where unsupported).
export function haptic(ms = 10) {
  try { navigator.vibrate?.(ms); } catch { /* ignore */ }
}
