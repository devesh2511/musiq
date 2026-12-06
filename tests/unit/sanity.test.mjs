import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

test('gsap is vendored', () => {
  assert.ok(existsSync('js/vendor/gsap.min.js'));
});

test('six self-hosted font files exist', () => {
  const fonts = ['inter-400', 'inter-500', 'inter-600', 'inter-700', 'fraunces-600', 'fraunces-700'];
  for (const f of fonts) assert.ok(existsSync(`assets/fonts/${f}.woff2`), f);
});
