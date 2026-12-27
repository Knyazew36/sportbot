import { useEffect, useLayoutEffect, useRef, useState } from 'react'

// Одна длительность и кривая на всё, что едет вместе с индикатором, — как в TabBar
export const SLIDE_MOTION = 'duration-[360ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none'

type Box = { x: number; width: number }

/**
 * Место скользящей пилюли под активным пунктом. Пункты внутри контейнера (ref, position: relative) помечаются
 * data-slide-item. offset* не зависят от transform, поэтому нажатие и открытие шторки замер не сбивают.
 * itemsKey — всё, что меняет состав пунктов
 */
export const useSlidingIndicator = <T extends HTMLElement>(activeIndex: number, itemsKey: string) => {
  const ref = useRef<T>(null)
  const [boxes, setBoxes] = useState<Box[]>([])

  // Первый замер — до отрисовки, поэтому пилюля не появляется из угла. Перемер — смена ширины и догрузка шрифта
  useLayoutEffect(() => {
    const list = ref.current
    if (!list) return
    const nodes = Array.from(list.querySelectorAll<HTMLElement>('[data-slide-item]'))
    const measure = () => {
      const next = nodes.map(node => ({ x: node.offsetLeft, width: node.offsetWidth }))
      setBoxes(prev =>
        prev.length === next.length && prev.every((box, i) => box.x === next[i]!.x && box.width === next[i]!.width)
          ? prev
          : next,
      )
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(list)
    nodes.forEach(node => observer.observe(node))
    void document.fonts?.ready.then(measure)
    return () => observer.disconnect()
  }, [itemsKey])

  const found = boxes[activeIndex]
  // Нулевая ширина — контейнер скрыт: пилюлю не рисуем, чтобы потом она не вырастала из нуля на глазах
  const box = found && found.width > 0 ? found : null

  // Переходы включаются кадром позже замера, иначе при открытии пилюля едет на глазах
  const measured = boxes.some(item => item.width > 0)
  const [animated, setAnimated] = useState(false)
  useEffect(() => {
    if (!measured) return
    const frame = requestAnimationFrame(() => setAnimated(true))
    return () => cancelAnimationFrame(frame)
  }, [measured])

  return { ref, box, animated }
}
