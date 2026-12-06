import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseHash } from '../../js/router.js';

test('empty hashes resolve to home', () => {
  for (const h of ['', '#', '#/']) assert.deepEqual(parseHash(h), { name: 'home', params: [] }, h);
});

test('name and params are split on slashes', () => {
  assert.deepEqual(parseHash('#player/woh'), { name: 'player', params: ['woh'] });
  assert.deepEqual(parseHash('#playlist/alt-rnb-darzi'), { name: 'playlist', params: ['alt-rnb-darzi'] });
  assert.deepEqual(parseHash('#map/gujarat'), { name: 'map', params: ['gujarat'] });
  assert.deepEqual(parseHash('#home'), { name: 'home', params: [] });
});

test('tolerates leading slash and trailing slash', () => {
  assert.deepEqual(parseHash('#/player/woh/'), { name: 'player', params: ['woh'] });
});
