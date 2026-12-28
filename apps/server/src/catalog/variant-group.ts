export const VARIANT_GROUP_MAX = 60;

/** Группа — просто совпадающая строка, поэтому регистр и пробелы не должны разводить её на две. */
export const normalizeVariantGroup = (
  value: string | null | undefined,
): string | null =>
  value?.trim().replace(/\s+/g, ' ').toLowerCase() || null;
