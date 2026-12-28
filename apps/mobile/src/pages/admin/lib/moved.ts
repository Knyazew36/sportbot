/** Список id с элементом, сдвинутым на shift */
export const moved = (ids: number[], index: number, shift: -1 | 1): number[] => {
  const next = [...ids];
  const [item] = next.splice(index, 1);
  if (item !== undefined) next.splice(index + shift, 0, item);
  return next;
};
