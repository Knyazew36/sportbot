// Варианты текста кампании. Номер — в адресе: flood.html?t=2, без номера берётся первый (он и идёт в PNG)
const COPY = [
  ['Ночные походы', 'к холодильнику?', ['Пора закрывать кухню.', 'Выбери часы для еды,', 'а Спортбот поможет их держаться.']],
]

const [first, second, lead] = COPY[Number(new URLSearchParams(location.search).get('t') ?? 1) - 1] ?? COPY[0]
const title = document.querySelector('h1')
title.innerHTML = `${first}<br />${second}`
// Строки режем по смыслу; в широкой колонке первые две помещаются в одну
const text = document.querySelector('.text')
const wide = parseFloat(getComputedStyle(title).getPropertyValue('--fit')) > 700
text.style.whiteSpace = 'pre-line'
text.textContent = wide ? `${lead[0]} ${lead[1]}\n${lead[2]}` : lead.join('\n')
// Ё выше остальных букв и цепляет верхнюю строку
if (/ё/i.test(second)) title.style.setProperty('--lh', '1.18')

// Длинную строку уменьшаем, а не переносим: --fit — ширина колонки из шаблона
document.fonts.ready.then(() => {
  const fit = parseFloat(getComputedStyle(title).getPropertyValue('--fit'))
  title.style.cssText += ';white-space:nowrap;width:max-content;align-self:var(--align,auto)'
  let size = parseFloat(getComputedStyle(title).fontSize)
  while (title.offsetWidth > fit && size > 60) title.style.fontSize = `${--size}px`
})
