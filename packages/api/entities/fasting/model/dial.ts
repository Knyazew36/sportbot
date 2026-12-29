/** Деление циферблата: отрезок в квадрате size × size */
export type DialTick = { x1: number; y1: number; x2: number; y2: number; done: boolean; head: boolean }

const TICKS = 60
const EDGE = 4
const LENGTH = 22
const HEAD_LENGTH = 36

/** Деления по кругу с двенадцати часов: пройденные, текущее (оно длиннее) и оставшиеся */
export const dialTicks = (progress: number, size: number): DialTick[] => {
  const passed = Math.min(TICKS - 1, Math.max(0, Math.floor(progress * TICKS)))
  const center = size / 2
  const outer = center - EDGE

  return Array.from({ length: TICKS }, (_, i) => {
    const head = i === passed
    const angle = (i / TICKS) * Math.PI * 2 - Math.PI / 2
    const inner = outer - (head ? HEAD_LENGTH : LENGTH)
    return {
      x1: center + Math.cos(angle) * inner,
      y1: center + Math.sin(angle) * inner,
      x2: center + Math.cos(angle) * outer,
      y2: center + Math.sin(angle) * outer,
      done: i < passed,
      head,
    }
  })
}
