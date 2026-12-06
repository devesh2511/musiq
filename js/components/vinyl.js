// SVG vinyl record. Optionally shows a cover (kept at native sharpness) as the centre label.
export function vinylSVG({ label = null, size = 300 } = {}) {
  const grooves = Array.from({ length: 9 }, (_, i) =>
    `<circle cx="50" cy="50" r="${46 - i * 3.2}" fill="none" stroke="rgba(255,255,255,${i % 2 ? 0.05 : 0.09})" stroke-width=".35"/>`).join('');
  const labelEl = label
    ? `<clipPath id="vl-${size}"><circle cx="50" cy="50" r="15.5"/></clipPath>
       <image href="${label}" x="34.5" y="34.5" width="31" height="31" clip-path="url(#vl-${size})" preserveAspectRatio="xMidYMid slice"/>`
    : `<circle cx="50" cy="50" r="15.5" fill="#efe9dc"/><text x="50" y="47" text-anchor="middle" font-size="3.2" font-family="Fraunces, serif" fill="#720000">LIMITED</text><text x="50" y="52" text-anchor="middle" font-size="3.2" font-family="Fraunces, serif" fill="#720000">EDITION</text>`;
  return `<svg class="vinyl-svg" viewBox="0 0 100 100" aria-hidden="true">
    <defs><radialGradient id="vg-${size}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#3a3a3a"/><stop offset=".45" stop-color="#111"/><stop offset="1" stop-color="#050505"/></radialGradient></defs>
    <circle cx="50" cy="50" r="49" fill="url(#vg-${size})"/>
    ${grooves}
    <path d="M18 30 A38 38 0 0 1 40 13" stroke="rgba(255,255,255,.22)" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    ${labelEl}
    <circle cx="50" cy="50" r="1.4" fill="#000"/>
  </svg>`;
}
