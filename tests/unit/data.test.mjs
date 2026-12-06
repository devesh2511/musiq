import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import * as D from '../../js/data.js';

const manifest = JSON.parse(readFileSync('assets/img/manifest.json', 'utf8'));
const fileOf = p => p.replace('assets/img/', '');

function allImagePaths() {
  const paths = [];
  D.SONGS.forEach(s => paths.push(s.cover));
  Object.values(D.PLAYLISTS).forEach(p => paths.push(p.cover));
  paths.push(D.ARTISTS.dizlaw.photo, D.ARTISTS.bhandrankar.photo);
  D.CONTACTS.forEach(c => paths.push(c.avatar));
  D.DESIGN_ITEMS.filter(d => d.thumb).forEach(d => paths.push(d.thumb));
  return paths;
}

test('every referenced image exists in manifest, lowercase, no spaces', () => {
  for (const p of allImagePaths()) {
    assert.match(p, /^assets\/img\/[a-z0-9-]+\.webp$/, p);
    assert.ok(manifest[fileOf(p)], `missing in manifest: ${p}`);
    assert.ok(existsSync(p), `missing file: ${p}`);
  }
});

test('coverQuality matches manifest width (large ⇔ w >= 200)', () => {
  for (const s of D.SONGS) {
    const [w] = manifest[fileOf(s.cover)];
    assert.equal(s.coverQuality, w >= 200 ? 'large' : 'thumb', s.id);
  }
});

test('HOME_TOP, playlist tracks, artist songs all resolve via getSong', () => {
  const ids = [...D.HOME_TOP, ...D.ARTISTS.dizlaw.songs, D.ARTISTS.dizlaw.newRelease];
  Object.values(D.PLAYLISTS).forEach(p => ids.push(...p.tracks));
  for (const id of ids) assert.ok(D.getSong(id), id);
  assert.deepEqual(D.HOME_TOP, ['maushi', 'vaastara', 'shor', 'kaala-teeka', '8peti', 'rukawat', 'ishq']);
});

test('alt-rnb-darzi headerSong is woh and its cover is the woh cover', () => {
  const p = D.PLAYLISTS['alt-rnb-darzi'];
  assert.equal(p.headerSong, 'woh');
  assert.equal(p.cover, D.getSong('woh').cover);
  assert.equal(p.title, 'Alternative R&B');
  assert.equal(p.caption, 'Darzi, Dizlaw, Gunda, Kaif & more');
  for (const pl of Object.values(D.PLAYLISTS)) assert.deepEqual(pl.tracks, ['neelay', 'shor', 'rukawat', 'ishq']);
});

test('GENRES has 8 entries and index 1 is R&B', () => {
  assert.equal(D.GENRES.length, 8);
  assert.equal(D.GENRES[1], 'R&B');
});

test('song ids are unique; durations are positive integers', () => {
  const ids = D.SONGS.map(s => s.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const s of D.SONGS) assert.ok(Number.isInteger(s.duration) && s.duration > 0, s.id);
  assert.equal(D.getSong('woh').duration, 302);
  assert.equal(D.getSong('nope'), undefined);
});

test('RNB_SECTIONS reference existing playlists in designed order', () => {
  assert.deepEqual(D.RNB_SECTIONS.map(s => s.title), ['Alternative R&B', 'Contemporary R&B', 'R&B Underground']);
  for (const s of D.RNB_SECTIONS) for (const id of s.playlists) assert.ok(D.PLAYLISTS[id], id);
});

test('lists match the design copy', () => {
  assert.equal(D.CONTACTS.length, 5);
  assert.deepEqual(D.STATES, ['Tamil Nadu', 'Maharashtra', 'Rajasthan', 'Himachal Pradesh', 'Gujarat']);
  assert.equal(D.DESIGN_ITEMS.length, 7);
  assert.equal(D.COMMUNITY_CARDS.length, 4);
  assert.equal(D.LYRICS.length, 6);
  for (const c of D.COMMUNITY_CARDS) assert.ok(existsSync(c.icon), c.icon);
});
