import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterByQuery, filterByCategory } from '../../js/lib/filter.js';

const people = [{ name: "Alia D'souza" }, { name: 'Soham Mehta' }, { name: 'Rohan Pandey' }];

test('filterByQuery matches case-insensitive substrings', () => {
  assert.deepEqual(filterByQuery(people, 'ali').map(p => p.name), ["Alia D'souza"]);
  assert.deepEqual(filterByQuery(people, 'HAN').map(p => p.name), ['Rohan Pandey']);
});

test('filterByQuery: blank query returns everything', () => {
  assert.equal(filterByQuery(people, '   ').length, 3);
  assert.equal(filterByQuery(people, '').length, 3);
});

test('filterByQuery: no match returns empty', () => {
  assert.deepEqual(filterByQuery(people, 'zz'), []);
});

test('filterByQuery supports a custom key', () => {
  assert.equal(filterByQuery([{ title: 'Neelay' }], 'nee', 'title').length, 1);
});

test('filterByCategory: null returns all, otherwise exact category', () => {
  const items = [{ category: 'Merch' }, { category: 'Poster' }, { category: 'Merch' }];
  assert.equal(filterByCategory(items, null).length, 3);
  assert.equal(filterByCategory(items, 'Merch').length, 2);
});
