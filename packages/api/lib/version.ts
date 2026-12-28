/** true, если `version` старше `min`. Обе вида major.minor.patch; пустая или непонятная строка никого не задевает */
export const isOlderThan = (version: string, min: string) => {
  if (!version || !min) return false
  const current = version.split('.').map(Number)
  const required = min.split('.').map(Number)
  if ([...current, ...required].some(Number.isNaN)) return false

  for (let i = 0; i < required.length; i += 1) {
    const diff = (current[i] ?? 0) - (required[i] ?? 0)
    if (diff !== 0) return diff < 0
  }
  return false
}
