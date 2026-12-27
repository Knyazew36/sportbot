// Подсказка про варианты показывается сама один раз — при первом заходе в вариант
const SEEN_KEY = 'sb:variant-hint-seen'

export const VARIANT_HINT_TITLE = 'Что такое вариант'

export const VARIANT_HINT_TEXT = [
  'Запасной состав той же тренировки: когда занят тренажёр, мало времени или занимаешься в другом зале.',
  'В очереди вариант не стоит. Бот предлагает основную тренировку, а вариант ты выбираешь сам на «Сегодня».',
  'Засчитывается как основная: после варианта очередь идёт дальше.',
]

export const isVariantHintSeen = (): boolean => {
  try {
    return localStorage.getItem(SEEN_KEY) === '1'
  } catch {
    // Хранилище закрыто (приватный режим) — подсказку не навязываем при каждом заходе
    return true
  }
}

export const markVariantHintSeen = (): void => {
  try {
    localStorage.setItem(SEEN_KEY, '1')
  } catch {
    // Не запомнили — покажем ещё раз, это не страшно
  }
}
