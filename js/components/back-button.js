import { h, onTap } from '../lib/dom.js';
import { back as goBack } from '../router.js';
import * as icons from './icons.js';

// variant: 'arrow' (thin white curved arrow), 'mint' (mint square, artist profile), 'chevron' (down chevron, bio)
export function backButton({ variant = 'arrow', onBack = goBack, label = 'Back' } = {}) {
  const btn = h('button', {
    type: 'button',
    class: `back-btn back-btn--${variant}${variant === 'chevron' ? ' chevron' : ''}`,
    'aria-label': label,
    html: variant === 'chevron' ? icons.chevronDown : icons.back,
  });
  onTap(btn, () => onBack(), { flash: variant !== 'mint' });
  return btn;
}
