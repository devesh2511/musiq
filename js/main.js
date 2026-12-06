// musiq web demo — entry point.
import { registerScreen, start, go, back } from './router.js';
import { toast, comingSoon } from './lib/toast.js';
import * as home from './screens/home.js';
import * as player from './screens/player.js';
import * as search from './screens/search.js';
import * as genre from './screens/genre.js';
import * as playlist from './screens/playlist.js';
import * as artist from './screens/artist.js';
import * as regional from './screens/regional.js';
import * as map from './screens/map.js';
import * as artistCard from './screens/artist-card.js';
import * as communities from './screens/communities.js';
import * as design from './screens/design.js';
import * as editor from './screens/editor.js';
import * as icons from './components/icons.js';
import * as np from './lib/now-playing.js';
import { REDUCED } from './lib/motion.js';

[home, player, search, genre, playlist, artist, regional, map, artistCard, communities, design, editor].forEach(registerScreen);

function fitPhone() {
  const scale = innerWidth >= 600 ? Math.min(1, (innerHeight - 48) / 880) : 1;
  document.documentElement.style.setProperty('--phone-scale', String(scale));
}
addEventListener('resize', fitPhone);
fitPhone();

// Now-playing island: shows what's playing and mutes/unmutes the beat.
function setupSoundToggle() {
  const btn = document.getElementById('sound-toggle');
  const engine = np.getEngine();
  const draw = () => {
    const muted = engine.muted;
    btn.setAttribute('aria-pressed', String(muted));
    btn.setAttribute('aria-label', muted ? 'Turn sound on' : 'Mute sound');
    btn.classList.toggle('is-muted', muted);
    btn.classList.toggle('is-playing', np.isPlaying());
    btn.innerHTML = `<span class="eq island-eq" aria-hidden="true"><i></i><i></i><i></i></span>${muted ? icons.soundOff : icons.sound}`;
  };
  btn.addEventListener('click', () => { engine.setMuted(!engine.muted); draw(); });
  np.onNowPlaying(draw);
  draw();
}
setupSoundToggle();

// Test/demo hooks (harmless in production).
window.__musiq = {
  go, back, toast, comingSoon,
  setQueue: np.setQueue, toggle: np.toggle, elapsed: np.elapsed,
  engineRunning: () => np.getEngine().running,
};

// Intro: a short "musiq" wordmark reveal, once per session, never on deep links.
const INTRO_KEY = 'musiq:intro';
function shouldShowIntro() {
  if (REDUCED || !window.gsap) return false;
  if (!['', '#', '#home'].includes(location.hash)) return false;
  try { return sessionStorage.getItem(INTRO_KEY) !== '1'; } catch { return false; }
}
function playIntro() {
  if (!shouldShowIntro()) return;
  try { sessionStorage.setItem(INTRO_KEY, '1'); } catch { /* private mode */ }
  const letters = [...'musiq'].map(c => `<span class="intro-letter">${c}</span>`).join('');
  const el = document.createElement('div');
  el.className = 'intro';
  el.innerHTML = `
    <div class="intro-mark">
      <img class="intro-icon" src="assets/icons/music.webp" alt="" width="84" height="84">
      <p class="intro-word" role="img" aria-label="musiq">${letters}</p>
      <span class="intro-line" aria-hidden="true"></span>
    </div>`;
  document.getElementById('phone').append(el);
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    tl.kill();
    gsap.to(el, { opacity: 0, duration: .25, ease: 'power1.out', onComplete: () => el.remove() });
  };
  const tl = gsap.timeline({ onComplete: finish });
  tl.from(el.querySelectorAll('.intro-letter'), { yPercent: 110, opacity: 0, duration: .5, stagger: .06, ease: 'power3.out' })
    .fromTo(el.querySelector('.intro-line'), { scaleX: 0 }, { scaleX: 1, duration: .4, ease: 'power2.inOut' }, .35)
    .from(el.querySelector('.intro-icon'), { scale: 0, rotation: -25, opacity: 0, duration: .45, ease: 'back.out(2.4)' }, .45)
    .to({}, { duration: .3 });
  el.addEventListener('click', finish);
}

playIntro();
start();
