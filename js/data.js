// Demo data for the musiq prototype. Everything here comes from the student's Figma screens.
// To use sharper images later, replace files in assets/img/ keeping the same names.

const img = name => `assets/img/${name}.webp`;

export const SONGS = [
  { id: 'woh',         title: 'Woh',         artist: 'Darzi',                  artistId: 'darzi',  duration: 302, cover: img('cover-woh'),         coverQuality: 'large' },
  { id: 'neelay',      title: 'Neelay',      artist: 'Dizlaw',                 artistId: 'dizlaw', duration: 169, cover: img('cover-neelay'),      coverQuality: 'large' },
  { id: 'maushi',      title: 'Maushi',      artist: 'Sneha Khanwalkar, Rada', artistId: null,     duration: 194, cover: img('thumb-maushi'),      coverQuality: 'thumb' },
  { id: 'vaastara',    title: 'Vaastara',    artist: 'Rare, VIZEN',            artistId: null,     duration: 124, cover: img('thumb-vaastara'),    coverQuality: 'thumb' },
  { id: 'shor',        title: 'Shor',        artist: 'Karigar',                artistId: null,     duration: 302, cover: img('thumb-shor'),        coverQuality: 'thumb' },
  { id: 'kaala-teeka', title: 'Kaala Teeka', artist: 'Dizlaw',                 artistId: 'dizlaw', duration: 171, cover: img('thumb-kaala-teeka'), coverQuality: 'thumb' },
  { id: '8peti',       title: '8PETI',       artist: 'DON YG, 70YU3K',         artistId: null,     duration: 140, cover: img('thumb-8peti'),       coverQuality: 'thumb' },
  { id: 'rukawat',     title: 'Rukawat',     artist: 'AFKAP',                  artistId: null,     duration: 177, cover: img('thumb-rukawat'),     coverQuality: 'thumb' },
  { id: 'ishq',        title: 'Ishq',        artist: 'Don Bhatta',             artistId: null,     duration: 213, cover: img('thumb-ishq'),        coverQuality: 'thumb' },
  { id: 'dilbar',      title: 'Dilbar',      artist: 'Dizlaw',                 artistId: 'dizlaw', duration: 194, cover: img('thumb-dilbar'),      coverQuality: 'thumb' },
  { id: 'jahapana',    title: 'Jahapana',    artist: 'Dizlaw',                 artistId: 'dizlaw', duration: 149, cover: img('thumb-jahapana'),    coverQuality: 'thumb' },
];

const byId = new Map(SONGS.map(s => [s.id, s]));
export const getSong = id => byId.get(id);

export const HOME_TOP = ['maushi', 'vaastara', 'shor', 'kaala-teeka', '8peti', 'rukawat', 'ishq'];

export const LYRICS = [
  'Woh, dheemi dheemi si hai woh',
  'Khoyi hui si',
  'Woh raaton mein',
  'Khayalon mein',
  'Aati hai woh',
  'Pighal gaye hum jo',
];

// Clockwise from the pointer at 12 o'clock.
export const GENRES = ['Hip/Hop', 'R&B', 'POP', 'Rock', 'Classical', 'Jazz', 'EDM', 'Fusion'];

const TRACKS = ['neelay', 'shor', 'rukawat', 'ishq'];

export const PLAYLISTS = {
  'alt-rnb-aarya':    { id: 'alt-rnb-aarya',    title: 'Alternative R&B',  caption: 'Aarya Blu, Rehan Sol, Miraaz & more',      cover: img('pl-aarya'),         tracks: TRACKS },
  'alt-rnb-darzi':    { id: 'alt-rnb-darzi',    title: 'Alternative R&B',  caption: 'Darzi, Dizlaw, Gunda, Kaif & more',        cover: img('cover-woh'),        tracks: TRACKS, headerSong: 'woh' },
  'cont-rnb-bizzare': { id: 'cont-rnb-bizzare', title: 'Contemporary R&B', caption: 'Kaali Notes, Vanya Noir, Aks & more',      cover: img('pl-bizzare'),       tracks: TRACKS },
  'cont-rnb-beach':   { id: 'cont-rnb-beach',   title: 'Contemporary R&B', caption: 'Neel.wav, Noor Afshan, The Midnight Baat & more', cover: img('pl-beach'), tracks: TRACKS },
  'rnb-under-stars':  { id: 'rnb-under-stars',  title: 'R&B Underground',  caption: 'Natkhat, Bombay Sunday, Niel Kaiz & more', cover: img('pl-underground-1'), tracks: TRACKS },
  'rnb-under-red':    { id: 'rnb-under-red',    title: 'R&B Underground',  caption: 'Kaif, Gunda, Rehan Sol & more',            cover: img('pl-underground-2'), tracks: TRACKS },
};

export const RNB_SECTIONS = [
  { title: 'Alternative R&B',  playlists: ['alt-rnb-aarya', 'alt-rnb-darzi'] },
  { title: 'Contemporary R&B', playlists: ['cont-rnb-bizzare', 'cont-rnb-beach'] },
  { title: 'R&B Underground',  playlists: ['rnb-under-stars', 'rnb-under-red'] },
];

export const ARTISTS = {
  dizlaw: {
    id: 'dizlaw',
    name: 'DIZLAW',
    listeners: '112.9k monthly listeners',
    photo: img('artist-dizlaw'),
    songs: ['dilbar', 'neelay', 'jahapana', 'kaala-teeka'],
    newRelease: 'neelay',
    city: 'NAVI MUMBAI',
    // Verbatim from the design ("Artist discovery-9"). "Azadi Records" is rendered as a link.
    bio: 'Dishant Kamble, known as Dizlaw is a prominent breakout artist in the Indian independent music scene. He operates at a unique crossroads where vulnerable Hindi indie-pop storytelling meets smooth R&B and lo-fi hip-hop rhythms. signed to the tastemaker independent label Azadi Records, Dizlaw has quickly set himself apart from traditional, hyper-masculine rap stereotypes by crafting what critics describe as an "introspective, coming-of-age diary" set to music',
  },
  bhandrankar: {
    id: 'bhandrankar',
    name: 'BHANDRANKAR',
    tagline: 'Independent rapper-producer hailing from Vadodara, Gujarat',
    photo: img('artist-bhandrankar'),
  },
};

export const CONTACTS = [
  { id: 'soham',   name: 'Soham Mehta',   avatar: img('avatar-soham') },
  { id: 'alia',    name: "Alia D'souza",  avatar: img('avatar-alia') },
  { id: 'rohan',   name: 'Rohan Pandey',  avatar: img('avatar-rohan') },
  { id: 'dhawal',  name: 'Dhawal Shetty', avatar: img('avatar-dhawal') },
  { id: 'sanjana', name: 'Sanjana Singh', avatar: img('avatar-sanjana') },
];

export const STATES = ['Tamil Nadu', 'Maharashtra', 'Rajasthan', 'Himachal Pradesh', 'Gujarat'];

export const DESIGN_ITEMS = [
  { name: 'Niel Kaiz',     category: 'Merch',     thumb: null },
  { name: 'Bombay Sunday', category: 'Album Art', thumb: null },
  { name: 'Natkhat',       category: 'Album Art', thumb: null },
  { name: 'Vanya Noir',    category: 'Poster',    thumb: null },
  { name: 'Neel.wav',      category: 'Merch',     thumb: null },
  { name: 'Noor',          category: 'Album Art', thumb: img('design-noor') },
  { name: 'Rehan Sol',     category: 'Poster',    thumb: img('design-rehan') },
];

export const COMMUNITY_CARDS = [
  { title: 'Live Listening Room',    body: 'Members listen to the same track or album together, react in real time & discuss it afterward.', icon: 'assets/icons/headphone.webp' },
  { title: 'Help Shape the Release', body: 'Artists can invite fans to vote on demo versions, artwork, track order or merchandise concepts.', icon: 'assets/icons/thumb-up.webp' },
  { title: 'Community Challenges',   body: 'Weekly activities such as “Vote an artist.” or “recommend a song in your mother tongue.”', icon: 'assets/icons/trophy.webp' },
  { title: 'Community Events',       body: 'Host virtual artist Q&As, album listening sessions, local gig meetups and monthly discovery nights.', icon: 'assets/icons/calendar.webp' },
];
