// Inline SVG icons drawn to match the line weight of the Figma screens.
const svg = (body, { vb = '0 0 24 24', fill = 'none', stroke = 'currentColor', sw = 2 } = {}) =>
  `<svg viewBox="${vb}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export const back = svg('<path d="M9.5 14.5 4 9l5.5-5.5"/><path d="M4 9h7.5a8.5 8.5 0 0 1 8.5 8.5V20"/>', { sw: 1.8 });
export const share = svg('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>', { sw: 1.8 });
export const play = svg('<path d="M8 5.5v13l10.5-6.5z"/>', { fill: 'currentColor', stroke: 'none' });
export const pause = svg('<rect x="6.5" y="5" width="4" height="14" rx="1"/><rect x="13.5" y="5" width="4" height="14" rx="1"/>', { fill: 'currentColor', stroke: 'none' });
export const prev = svg('<path d="M19 3.5v17L4 12z"/>', { fill: 'currentColor', stroke: 'none' });
export const next = svg('<path d="M5 3.5v17L20 12z"/>', { fill: 'currentColor', stroke: 'none' });
export const plus = svg('<rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="currentColor" stroke="none"/><path d="M12 7.5v9M7.5 12h9" stroke="#000" stroke-width="2.4"/>');
export const check = svg('<rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="currentColor" stroke="none"/><path d="m7.5 12.5 3 3 6-7" stroke="#000" stroke-width="2.4"/>');
export const menu = svg('<path d="M3 6h18M3 12h18M3 18h18"/>', { sw: 1.8 });
export const search = svg('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.8-4.8"/>', { sw: 2.2 });
export const home = svg('<path d="M3.5 10.5 12 3.5l8.5 7V20a.5.5 0 0 1-.5.5h-5.5v-6h-5v6H4a.5.5 0 0 1-.5-.5z"/>', { sw: 1.8 });
export const chat = svg('<path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" fill="currentColor" stroke="none"/><circle cx="8" cy="12" r="1.3" fill="#1E1E1E" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="#1E1E1E" stroke="none"/><circle cx="16" cy="12" r="1.3" fill="#1E1E1E" stroke="none"/>');
export const profile = svg('<circle cx="12" cy="12" r="10" fill="currentColor" stroke="none"/><circle cx="12" cy="9.5" r="3.5" fill="#1E1E1E" stroke="none"/><path d="M5.5 18.5a7.5 7.5 0 0 1 13 0" fill="#1E1E1E" stroke="none"/>');
export const pencil = svg('<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/><path d="m14.5 5.5 3 3"/>', { sw: 1.6 });
export const filters = svg('<circle cx="12" cy="8" r="5"/><circle cx="8" cy="15" r="5"/><circle cx="16" cy="15" r="5"/>', { sw: 1.7 });
export const text = svg('<path d="M5 4h14M12 4v16M9 20h6"/>', { sw: 1.8 });
export const folderPlus = svg('<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/><path d="M12 11v6M9 14h6"/>', { sw: 1.7 });
export const layout = svg('<rect x="3" y="11" width="10" height="10"/><rect x="3" y="11" width="5" height="5"/><rect x="15" y="3" width="6" height="6"/><path d="M8 11v10M3 16h10"/>', { sw: 1.6 });
export const undo = svg('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>', { sw: 1.8 });
export const chevronDown = svg('<path d="m4 8 8 8 8-8"/>', { sw: 2.2 });
export const sound = svg('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>', { sw: 1.8 });
export const soundOff = svg('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>', { sw: 1.8 });
export const curvedArrow = svg('<path d="M6 4a14 14 0 0 1 12 15"/><path d="m14 16 4 3.5 3-4.5"/>', { sw: 1.8 });
