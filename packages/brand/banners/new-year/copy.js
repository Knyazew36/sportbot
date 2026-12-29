// Варианты текста кампании. Номер — в адресе: flood.html?t=2, без номера берётся первый (он и идёт в PNG)
const COPY = [
  ['Время вернуть', 'себя в форму', ['Новый год наступил.', 'Первая тренировка — сегодня.']],
  ['Праздники всё.', 'Пора в форму', ['Тренировка уже расписана.', 'Осталось начать.']],
  ['Оливье доеден?', 'Время тренировки', ['Открой Спортбот', 'и жми «Начать».']],
  ['Не с понедельника,', 'а сегодня', ['Год новый, отговорки старые.', 'Пора начинать.']],
  ['Обещал себе', 'с нового года?', ['Он уже наступил.', 'Первый подход ждёт.']],
]

const [first, second, lead] = COPY[Number(new URLSearchParams(location.search).get('t') ?? 1) - 1] ?? COPY[0]
const title = document.querySelector('h1')
title.innerHTML = `${first}<br />${second}`
const text = document.querySelector('.text')
text.style.whiteSpace = 'pre-line'
// Тире не должно начинать строку
text.textContent = lead.join('\n').replaceAll(' —', '\u00a0—')
// Ё выше остальных букв и цепляет верхнюю строку
if (/ё/i.test(second)) title.style.setProperty('--lh', '1.18')

// Длинную строку уменьшаем, а не переносим: --fit — ширина колонки из шаблона
document.fonts.ready.then(() => {
  const fit = parseFloat(getComputedStyle(title).getPropertyValue('--fit'))
  title.style.cssText += ';white-space:nowrap;width:max-content;align-self:var(--align,auto)'
  let size = parseFloat(getComputedStyle(title).fontSize)
  while (title.offsetWidth > fit && size > 60) title.style.fontSize = `${--size}px`
})
