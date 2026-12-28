// Кольцо таймера для промо. Геометрия и подписи — как у карточки идущего голодания
// в apps/frontend (TimerCard + kit/Ring). Данные — демо: режим 16:8, прошло 11:24

// Формат кадра задаёт адрес: ?f=4x5, ?f=1x1 или ?f=16x9
const asked = new URLSearchParams(location.search).get('f')
const format = ['16x9', '1x1'].includes(asked) ? asked : '4x5'
document.documentElement.classList.add(`f-${format}`)

const DEMO = { elapsed: '11:24', seconds: ':07', target: '16 ч', progress: 684 / 960 }

// Факты плашками возле кольца: подпись и значение
const FACTS = [
  ['Режим', '16:8'],
  ['Серия', '9 дней'],
  ['Можно есть в', '12:00'],
]

// Кольцо с делениями, цвет берёт у текста родителя
const ring = (size, stroke, inset) => {
  const r = size / 2 - stroke - inset
  const c = 2 * Math.PI * r
  const track = 'color-mix(in oklab, currentColor 30%, transparent)'
  const k = size / 208
  let ticks = ''
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2
    const long = i % 5 === 0
    const r1 = size / 2 - 2 * k
    const r2 = r1 - (long ? 7 : 3.5) * k
    const p = (rad, f) => (size / 2 + f(a) * rad).toFixed(2)
    ticks += `<line x1="${p(r1, Math.cos)}" y1="${p(r1, Math.sin)}" x2="${p(r2, Math.cos)}" y2="${p(r2, Math.sin)}" stroke="${track}" stroke-width="${(long ? 1.5 : 1) * k}"/>`
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${ticks}
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${track}" stroke-width="${stroke}" opacity="0.5"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - DEMO.progress)}"/>
  </svg>`
}

// Кольцо с таймером внутри; пропорции как у кольца 208px в приложении (толщина 9, поле 10)
const timer = size => `
  <div class="ring" style="--d:${size}px;width:${size}px;height:${size}px">
    ${ring(size, (size / 208) * 9, (size / 208) * 10)}
    <div class="center">
      <span class="cap">без еды</span>
      <span class="poster num time">${DEMO.elapsed}<i>${DEMO.seconds}</i></span>
      <span class="of">из ${DEMO.target}</span>
    </div>
  </div>`

const facts = () =>
  FACTS.map(([label, value], i) => `<div class="fact fact-${i + 1}"><span>${label}</span><b>${value}</b></div>`).join('')

const mount = (selector, html) => {
  for (const node of document.querySelectorAll(selector)) node.innerHTML = html
}

window.PromoUI = { format, timer, facts, mount }
