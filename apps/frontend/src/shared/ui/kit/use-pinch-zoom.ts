import { useEffect, useRef } from 'react'

const MAX_SCALE = 4
const DOUBLE_TAP_SCALE = 2.5
const DOUBLE_TAP_MS = 300
// Палец при тапе чуть ездит — сдвиг в этих пределах тапом и считаем
const TAP_SLOP = 10

type Point = { x: number; y: number }

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
const middle = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
const clamp = (value: number, limit: number) => Math.min(limit, Math.max(-limit, value))

// Щипок, перетаскивание и двойной тап для картинки с object-contain внутри box.
// WebView Telegram свой зум страницы не даёт, поэтому жесты считаем сами.
// Трансформацию пишем прямо в стиль: рендер React на каждое движение пальца не нужен
export const usePinchZoom = (active: boolean) => {
  const boxRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  const reset = useRef<() => void>(() => {})

  useEffect(() => {
    const box = boxRef.current
    const image = imageRef.current
    if (!box || !image) return

    const pointers = new Map<number, Point>()
    let view = { scale: 1, x: 0, y: 0 }
    let tapStart: Point | null = null
    let lastTap = 0

    // Точка относительно центра box — от него же считается transform
    const local = (e: PointerEvent) => {
      const rect = box.getBoundingClientRect()
      return { x: e.clientX - rect.left - rect.width / 2, y: e.clientY - rect.top - rect.height / 2 }
    }

    const apply = (scale: number, x: number, y: number) => {
      // Не даём увести картинку дальше её краёв (учитываем поля от object-contain)
      const fit = Math.min(box.clientWidth / image.naturalWidth, box.clientHeight / image.naturalHeight) || 0
      const limitX = Math.max(0, (image.naturalWidth * fit * scale - box.clientWidth) / 2)
      const limitY = Math.max(0, (image.naturalHeight * fit * scale - box.clientHeight) / 2)
      view = { scale, x: clamp(x, limitX), y: clamp(y, limitY) }
      image.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.scale})`
    }

    // Приближаем так, чтобы точка под пальцами (from) оказалась в to
    const zoom = (scale: number, from: Point, to: Point) => {
      const next = Math.min(MAX_SCALE, Math.max(1, scale))
      const ratio = next / view.scale
      apply(next, to.x - (from.x - view.x) * ratio, to.y - (from.y - view.y) * ratio)
    }

    reset.current = () => apply(1, 0, 0)

    const down = (e: PointerEvent) => {
      box.setPointerCapture(e.pointerId)
      pointers.set(e.pointerId, local(e))
      tapStart = pointers.size === 1 ? local(e) : null
    }

    const move = (e: PointerEvent) => {
      const prev = pointers.get(e.pointerId)
      if (!prev) return
      const point = local(e)
      if (tapStart && distance(tapStart, point) > TAP_SLOP) tapStart = null
      const other = [...pointers].find(([id]) => id !== e.pointerId)?.[1]
      pointers.set(e.pointerId, point)
      if (other) {
        const spread = distance(prev, other)
        if (spread) zoom(view.scale * (distance(point, other) / spread), middle(prev, other), middle(point, other))
      } else if (view.scale > 1) {
        apply(view.scale, view.x + point.x - prev.x, view.y + point.y - prev.y)
      }
    }

    const up = (e: PointerEvent) => {
      pointers.delete(e.pointerId)
      if (!tapStart || e.type === 'pointercancel') return
      tapStart = null
      if (e.timeStamp - lastTap > DOUBLE_TAP_MS) {
        lastTap = e.timeStamp
        return
      }
      lastTap = 0
      const point = local(e)
      if (view.scale > 1) apply(1, 0, 0)
      else zoom(DOUBLE_TAP_SCALE, point, point)
    }

    // Пока приближаем или двигаем фото, карусель не должна листаться. Embla слушает touch/mouse выше по дереву,
    // а React-обработчики срабатывают позже него — поэтому нативные слушатели. Конец жеста пропускаем, чтобы лента доехала
    const holdCarousel = (e: Event) => {
      const pinch = 'touches' in e && (e as TouchEvent).touches.length > 1
      if (pinch || view.scale > 1) e.stopPropagation()
    }
    const held = ['touchstart', 'touchmove', 'mousedown'] as const

    box.addEventListener('pointerdown', down)
    box.addEventListener('pointermove', move)
    box.addEventListener('pointerup', up)
    box.addEventListener('pointercancel', up)
    held.forEach(type => box.addEventListener(type, holdCarousel))
    return () => {
      box.removeEventListener('pointerdown', down)
      box.removeEventListener('pointermove', move)
      box.removeEventListener('pointerup', up)
      box.removeEventListener('pointercancel', up)
      held.forEach(type => box.removeEventListener(type, holdCarousel))
    }
  }, [])

  // Пролистнули на другое фото — это возвращаем к исходному размеру
  useEffect(() => {
    if (!active) reset.current()
  }, [active])

  return { boxRef, imageRef }
}
