import { h, onTap } from '../lib/dom.js';
import { go } from '../router.js';
import { comingSoon } from '../lib/toast.js';
import { REDUCED } from '../lib/motion.js';
import { HOME_TOP, getSong } from '../data.js';
import { songRow } from '../components/song-row.js';
import { openDrawer } from '../components/drawer.js';
import * as icons from '../components/icons.js';

export const name = 'home';

export function render() {
  const menuBtn = h('button', { type: 'button', class: 'icon-btn menu-btn', 'aria-label': 'Open menu', html: icons.menu });
  menuBtn.addEventListener('click', () => openDrawer());

  const searchBar = h('button', { type: 'button', class: 'search-bar search-field', 'aria-label': 'Search' },
    h('span', { html: icons.search }), h('span', { class: 'search-bar-hint' }, 'Search artists, songs, genres'));
  onTap(searchBar, () => go('search'), { flash: false });

  const explore = h('button', { type: 'button', class: 'banner-explore' }, 'Explore more');
  onTap(explore, () => go('search'));

  const banner = h('section', { class: 'genre-banner', 'aria-label': 'Genre of the week' },
    h('h2', { class: 'banner-title' }, 'THIS WEEK GENRE IS ROCK'),
    h('img', { class: 'banner-art', src: 'assets/img/banner-guitar.webp', alt: 'Electric guitar', width: 378, height: 127 }),
    explore,
  );

  const list = h('ul', { class: 'song-list' }, HOME_TOP.map(id => songRow(getSong(id), { queue: HOME_TOP })));

  const nav = h('nav', { class: 'bottom-nav', 'aria-label': 'Main' },
    h('button', { type: 'button', class: 'nav-btn is-active', 'aria-label': 'Home', 'aria-current': 'page', html: icons.home }),
    navBtn('Chat', icons.chat),
    navBtn('Profile', icons.profile),
  );

  return h('section', { class: 'screen screen-home', dataset: { screen: 'home' } },
    h('header', { class: 'home-topbar' }, menuBtn),
    h('div', { class: 'home-body' },
      searchBar,
      banner,
      h('h3', { class: 'section-heading' }, 'Top songs voted by listeners'),
      list,
    ),
    nav,
  );
}

function navBtn(label, icon) {
  const b = h('button', { type: 'button', class: 'nav-btn', 'aria-label': label, html: icon });
  b.addEventListener('click', () => comingSoon(label));
  return b;
}

export function enter(el) {
  if (REDUCED || !window.gsap) return;
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.from(el.querySelector('.genre-banner'), { y: 16, opacity: 0, scale: .98, duration: .55 })
    .from(el.querySelector('.banner-art'), { x: -40, rotate: -4, opacity: 0, duration: .8, ease: 'expo.out' }, '-=.35')
    .from(el.querySelectorAll('.song-row'), { y: 10, opacity: 0, duration: .35, stagger: .035 }, '-=.5');
}
