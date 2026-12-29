/** Копия тела операции очереди, где под ключами keys id from заменён на to — на любой глубине */
export const replaceLocalId = (value: unknown, keys: string[], from: number, to: number, key = ''): unknown => {
  if (Array.isArray(value)) return value.map((item) => replaceLocalId(item, keys, from, to, key));
  if (value !== null && typeof value === 'object')
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, replaceLocalId(v, keys, from, to, k)]));
  return value === from && keys.includes(key) ? to : value;
};
