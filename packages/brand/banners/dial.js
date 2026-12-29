// Циферблат голодания как в приложении (packages/api/entities/fasting/model/dial.ts): 60 делений по кругу.
// <svg data-dial data-from="0.5" data-to="0.83" data-head="0.7"> — доли круга с двенадцати часов.
// Цвета — в CSS: line.on, line.off, line.head
const TICKS = 60
const SIZE = 300
const EDGE = 4
const LENGTH = 22
const HEAD_LENGTH = 36

for (const svg of document.querySelectorAll('svg[data-dial]')) {
  const from = Number(svg.dataset.from ?? 0)
  const to = Number(svg.dataset.to ?? 0)
  const head = svg.dataset.head === undefined ? -1 : Math.floor(Number(svg.dataset.head) * TICKS)
  const center = SIZE / 2
  const outer = center - EDGE

  svg.setAttribute('viewBox', `0 0 ${SIZE} ${SIZE}`)
  for (let i = 0; i < TICKS; i++) {
    const isHead = i === head
    const angle = (i / TICKS) * Math.PI * 2 - Math.PI / 2
    const inner = outer - (isHead ? HEAD_LENGTH : LENGTH)
    const part = i / TICKS
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
    line.setAttribute('x1', center + Math.cos(angle) * inner)
    line.setAttribute('y1', center + Math.sin(angle) * inner)
    line.setAttribute('x2', center + Math.cos(angle) * outer)
    line.setAttribute('y2', center + Math.sin(angle) * outer)
    line.setAttribute('stroke-width', isHead ? 8 : 6)
    line.setAttribute('stroke-linecap', 'round')
    line.setAttribute('class', isHead ? 'head' : part >= from && part < to ? 'on' : 'off')
    svg.append(line)
  }
}
