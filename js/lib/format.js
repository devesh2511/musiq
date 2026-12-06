export function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// Keep "& more" together so a caption wraps as "…Kaif / & more", never "…Kaif & / more".
export const keepTail = text => text.replace(/ & more$/, ' & more');
