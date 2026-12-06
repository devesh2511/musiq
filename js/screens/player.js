import { h, onTap } from '../lib/dom.js';
import { go, replace, currentRoute } from '../router.js';
import { toast, comingSoon } from '../lib/toast.js';
import { REDUCED, haptic } from '../lib/motion.js';
import { formatTime, lyricIndexAt } from '../lib/player-state.js';
import * as np from '../lib/now-playing.js';
import { getSong, LYRICS } from '../data.js';
import { backButton } from '../components/back-button.js';
import { library } from '../components/song-row.js';
import { openShareSheet } from '../components/share-sheet.js';
import { vinylSVG } from '../components/vinyl.js';
import { attachDiscScrub } from '../components/disc-scrub.js';
import * as icons from '../components/icons.js';

export const name = 'player';

// One-time hints, once per session each: first "tap the cover", then "spin the record".
const POSTER_HINT = 'musiq:poster-hint';
const DISC_HINT = 'musiq:disc-hint';
function takeHint(key) {
  try {
    if (sessionStorage.getItem(key)) return false;
    sessionStorage.setItem(key, '1');
  } catch { /* private mode: show it */ }
  return true;
}
// A short label for when the cover shrinks on short screens, so the pill never hides the art.
const hintEl = (text, short) => h('div', { class: 'disc-hint', 'aria-hidden': 'true' },
  h('span', { class: 'disc-hint-arrow', html: icons.curvedArrow }),
  h('span', { class: 'disc-hint-long' }, text), h('span', { class: 'disc-hint-short' }, short));

const HIRES = 200;   // px: covers at least this wide fill the poster; smaller ones get the framed treatment

export function render([id]) {
  const song = getSong(id);
  if (!song) return null;
  if (np.current() !== id) {
    const q = np.queue();
    const i = q.indexOf(id);
    np.setQueue(i >= 0 ? q : [id], Math.max(0, i));
  }

  const share = h('button', { type: 'button', class: 'icon-btn share-btn', 'aria-label': 'Share song', html: icons.share });
  onTap(share, () => openShareSheet({ context: song }), { flash: false });

  // Every song rests on its poster; a tap turns it into the record (and back).
  const poster = h('button', { type: 'button', class: 'cover-face cover-face--poster', 'aria-pressed': 'false', 'aria-label': 'Show record' },
    h('img', { class: 'poster-blur', src: song.cover, alt: '', 'aria-hidden': 'true', draggable: 'false' }),
    h('img', { class: 'cover-img', src: song.cover, alt: `${song.title} cover art`, draggable: 'false' }));
  const record = h('div', { class: 'cover-face cover-face--record' },
    h('div', { class: 'vinyl-label', role: 'button', tabindex: '-1', 'aria-label': 'Show poster', html: vinylSVG({ label: song.cover, size: 301 }) }));
  const cover = h('div', { class: `ticket-cover${song.coverQuality === 'large' ? ' is-hires' : ''}` }, poster, record);

  if (takeHint(POSTER_HINT)) cover.append(hintEl('Tap the cover to spin the record', 'Tap to spin'));

  const pencil = h('button', { type: 'button', class: 'icon-btn pencil-btn', 'aria-label': 'Edit cover art', html: icons.pencil });
  onTap(pencil, () => {
    if (song.coverQuality === 'large') go(`editor/${song.id}`);
    else comingSoon('Editing this cover');
  }, { flash: false });

  const inLib = library.has(song.id);
  const add = h('button', { type: 'button', class: 'icon-btn add-btn add-btn--ticket', 'aria-pressed': String(inLib), 'aria-label': 'Add to library', html: inLib ? icons.check : icons.plus });
  add.addEventListener('click', () => {
    const on = !library.has(song.id);
    on ? library.add(song.id) : library.delete(song.id);
    add.setAttribute('aria-pressed', String(on));
    add.innerHTML = on ? icons.check : icons.plus;
    toast(on ? 'Added to your library' : 'Removed from your library');
  });

  const openArtist = () => {
    if (song.artistId === 'dizlaw') go('artist/dizlaw');
    else comingSoon(`${song.artist}'s profile`);
  };
  const ticketArtist = h('button', { type: 'button', class: 'ticket-artist serif-name' }, song.artist.toUpperCase());
  const trackArtist = h('button', { type: 'button', class: 'track-artist' }, song.artist);
  ticketArtist.addEventListener('click', openArtist);
  trackArtist.addEventListener('click', openArtist);

  const progress = h('input', { type: 'range', class: 'progress', min: 0, max: song.duration, step: 1, value: 0, 'aria-label': 'Seek' });
  progress.addEventListener('input', () => np.seek(Number(progress.value)));

  const prevBtn = h('button', { type: 'button', class: 'transport prev-btn', 'aria-label': 'Previous song', html: icons.prev });
  const nextBtn = h('button', { type: 'button', class: 'transport next-btn', 'aria-label': 'Next song', html: icons.next });
  const playBtn = h('button', { type: 'button', class: 'play-btn', 'aria-pressed': 'false', 'aria-label': 'Play' });
  prevBtn.addEventListener('click', () => { const nid = np.prev(); if (nid && nid !== song.id) replace(`player/${nid}`); else np.seek(0); });
  nextBtn.addEventListener('click', () => { const nid = np.next(); if (nid && nid !== song.id) replace(`player/${nid}`); else np.seek(0); });
  playBtn.addEventListener('click', () => np.toggle());

  const lyrics = h('div', { class: 'lyrics', 'aria-label': 'Lyrics' },
    LYRICS.map(line => h('p', { class: 'lyric' }, line)));

  const ticket = h('article', { class: 'ticket', 'aria-label': `${song.title} by ${song.artist}` },
    h('div', { class: 'ticket-head' }, ticketArtist),
    cover,
    h('div', { class: 'ticket-meta' },
      pencil,
      h('div', { class: 'track-text' }, h('h1', { class: 'track-title' }, song.title), trackArtist),
      add),
    h('div', { class: 'ticket-progress' },
      progress,
      h('div', { class: 'times' },
        h('span', { class: 'time-current' }, '0:00'),
        h('span', { class: 'time-total' }, formatTime(song.duration)))),
    h('div', { class: 'ticket-controls' }, prevBtn, playBtn, nextBtn),
    h('div', { class: 'perforation', 'aria-hidden': 'true' }),
    lyrics,
  );

  return h('section', { class: 'screen screen-player', dataset: { screen: 'player', songId: song.id } },
    h('div', { class: 'beat-glow', 'aria-hidden': 'true' }),
    h('header', { class: 'player-topbar topbar' }, backButton(), share),
    ticket,
  );
}

export function enter(el) {
  const id = el.dataset.songId;
  const song = getSong(id);
  const playBtn = el.querySelector('.play-btn');
  const timeEl = el.querySelector('.time-current');
  const progress = el.querySelector('.progress');
  const lines = [...el.querySelectorAll('.lyric')];
  const lyricsBox = el.querySelector('.lyrics');
  const glow = el.querySelector('.beat-glow');
  const ticket = el.querySelector('.ticket');
  let lastLyric = -1;
  let lastSec = -1;
  let raf = 0;

  const drawTransport = () => {
    const playing = np.isPlaying();
    playBtn.setAttribute('aria-pressed', String(playing));
    playBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    playBtn.innerHTML = playing ? icons.pause : icons.play;
    el.classList.toggle('is-playing', playing);
  };
  drawTransport();
  const unsub = np.onNowPlaying(() => {
    drawTransport();
    const cur = np.current();
    const route = currentRoute();
    const showing = route?.name === 'player' && route.params[0] === id;
    if (showing && cur && cur !== id) replace(`player/${cur}`);   // auto-advance at song end
  });

  // Side cut-outs line up with the perforation, wherever the layout puts it.
  const placeCut = () => {
    const perf = el.querySelector('.perforation');
    ticket.style.setProperty('--cut-y', `${perf.offsetTop + perf.offsetHeight / 2}px`);
    // Pad the lyrics so the first and last lines can sit in the centre.
    lyricsBox.style.setProperty('--lyrics-pad', `${Math.max(24, lyricsBox.clientHeight / 2 - 16)}px`);
    lastLyric = -1;
  };
  const ro = new ResizeObserver(placeCut);
  ro.observe(ticket);
  placeCut();

  const tick = () => {
    const t = Math.min(np.elapsed(), song.duration);
    const sec = Math.floor(t);
    if (sec !== lastSec) {
      lastSec = sec;
      timeEl.textContent = formatTime(sec);
      if (document.activeElement !== progress) progress.value = String(sec);
      progress.style.setProperty('--p', `${(t / song.duration) * 100}%`);
    }
    // Start two lines in so the resting screen matches the design (3rd line highlighted).
    const li = lyricIndexAt(t + 8, lines.length);
    if (li !== lastLyric) {
      lines[lastLyric]?.classList.remove('is-active');
      lines[li].classList.add('is-active');
      if (lastLyric !== -1 && el.classList.contains('is-scrubbing')) { np.getEngine().tick(); haptic(5); }
      const top = lines[li].offsetTop - lyricsBox.clientHeight / 2 + lines[li].offsetHeight / 2;
      const instant = lastLyric === -1 || REDUCED || el.classList.contains('is-scrubbing');
      lyricsBox.scrollTo({ top, behavior: instant ? 'auto' : 'smooth' });
      lastLyric = li;
    }
    if (!REDUCED && np.isPlaying()) {
      // Pulse on every beat, from the clock (works even when muted).
      const bpm = np.getEngine().bpm || 84;
      const phase = (t * bpm / 60) % 1;
      glow.style.opacity = String(0.35 + 0.65 * (1 - phase) ** 3);
    } else {
      glow.style.opacity = '0.35';
    }
    raf = requestAnimationFrame(tick);
  };
  tick();

  // Poster <-> record. Each song starts on the poster.
  const coverBox = el.querySelector('.ticket-cover');
  const posterBtn = coverBox.querySelector('.cover-face--poster');
  const art = posterBtn.querySelector('.cover-img');
  const label = el.querySelector('.vinyl-label');
  const fitArt = () => {
    if (!art.naturalWidth) return;
    coverBox.classList.toggle('is-hires', art.naturalWidth >= HIRES);
    coverBox.style.setProperty('--nat', `${art.naturalWidth}px`);
  };
  art.complete ? fitArt() : art.addEventListener('load', fitArt, { once: true });

  const dropHint = () => el.querySelector('.disc-hint')?.remove();
  let hintTimer = setTimeout(dropHint, 4800);   // the poster hint fades by itself too
  const setRecord = on => {
    coverBox.classList.toggle('is-record', on);
    posterBtn.setAttribute('aria-pressed', String(on));
    label.tabIndex = on ? 0 : -1;
    (on ? label : posterBtn).focus({ preventScroll: true });
    if (!on) return;
    dropHint();
    if (takeHint(DISC_HINT)) {
      coverBox.append(hintEl('Spin the record to skip ahead', 'Spin to skip'));
      clearTimeout(hintTimer);
      hintTimer = setTimeout(dropHint, 4800);   // after its fade-out (CSS), or straight away under reduced motion
    }
  };
  onTap(posterBtn, () => setRecord(true), { flash: false });
  label.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setRecord(false); }
  });

  // Turn the record to move through the song; a tap on it goes back to the poster.
  const detachScrub = attachDiscScrub({
    screen: el, surface: label, rotor: label,
    duration: song.duration, songId: id,
    onGrab: dropHint, onTap: () => setRecord(false),
  });
  el._cleanup = () => { cancelAnimationFrame(raf); unsub(); ro.disconnect(); detachScrub(); clearTimeout(hintTimer); };

  if (REDUCED || !window.gsap) return;
  const tl = gsap.timeline();
  tl.fromTo(ticket, { clipPath: 'inset(0 0 100% 0)', y: -24 },
    { clipPath: 'inset(0 0 0% 0)', y: 0, duration: .75, ease: 'power3.out', clearProps: 'clipPath' })
    .from(el.querySelector('.ticket-cover'), { scale: .86, opacity: 0, duration: .55, ease: 'back.out(1.7)' }, '-=.35')
    .from(el.querySelectorAll('.ticket-meta, .ticket-progress, .ticket-controls'), { y: 10, opacity: 0, duration: .35, stagger: .06, ease: 'power2.out' }, '-=.3');
}

export function leave(el) {
  el._cleanup?.();
}
