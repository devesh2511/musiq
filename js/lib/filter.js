// Pure list filters shared by search fields and chips.
export function filterByQuery(items, query, key = 'name') {
  const q = String(query ?? '').trim().toLowerCase();
  if (!q) return items.slice();
  return items.filter(item => String(item[key] ?? '').toLowerCase().includes(q));
}

export function filterByCategory(items, category, key = 'category') {
  if (category == null) return items.slice();
  return items.filter(item => item[key] === category);
}
