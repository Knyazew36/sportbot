/** Сколько держится каждый сменяющийся кадр, мс; после последнего остаётся календарь */
export const SCENE_MS = [1300, 1500, 1400]

export const REST_SECONDS = 90
export const REPS = 12

const DAYS = 28
// Тренировки через день: клетки закрашиваются по очереди
export const CALENDAR = Array.from({ length: DAYS }, (_, i) => ({ id: i, done: i % 2 === 0 }))
