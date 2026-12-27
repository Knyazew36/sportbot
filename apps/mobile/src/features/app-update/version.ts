/** true, если `version` старше `min`. Обе вида major.minor.patch; непонятная строка никого не блокирует */
export const isOlderThan = (version: string, min: string) => {
  const current = version.split('.').map(Number);
  const required = min.split('.').map(Number);
  if ([...current, ...required].some(Number.isNaN)) return false;

  for (let i = 0; i < required.length; i += 1) {
    const diff = (current[i] ?? 0) - required[i];
    if (diff !== 0) return diff < 0;
  }
  return false;
};
