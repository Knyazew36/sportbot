import { useEffect, useRef, useState } from 'react'

import { local } from '@/shared/lib/storage'
import { haptic } from '@/shared/miniapp'

import { loadFigure } from './figure-data'
import { type BodyScene, createBodyScene } from './scene'

const FIGURE_KEY = 'muscle-body-figure'

export type Figure = 'male' | 'female'
export type Side = 'front' | 'back'

// Состояние карты тела: выбранная мышца, сторона, фигура и живая сцена в контейнере hostRef
export const useMuscleBody = (levels: Readonly<Record<string, number>>, reveal = false) => {
  const hostRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<BodyScene | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [side, setSide] = useState<Side>('front')
  // Пола в профиле нет: выбор фигуры помнит устройство
  const [figure, setFigure] = useState<Figure>(() => (local.get(FIGURE_KEY) === 'female' ? 'female' : 'male'))
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (failed || !hostRef.current) return
    try {
      sceneRef.current = createBodyScene(hostRef.current, {
        onPick: code => {
          if (code) haptic.select()
          setSelected(current => (code === current ? null : code))
        },
        onSide: back => setSide(back ? 'back' : 'front'),
        onLost: () => setFailed(true),
        reveal,
      })
    } catch {
      setFailed(true)
    }
    return () => {
      sceneRef.current?.dispose()
      sceneRef.current = null
    }
  }, [failed, reveal])

  // Уровни — раньше фигуры: первое появление должно быть уже раскрашенным
  useEffect(() => sceneRef.current?.setLevels(levels), [levels])
  useEffect(() => sceneRef.current?.select(selected), [selected])

  useEffect(() => {
    let stale = false
    loadFigure(figure === 'female').then(
      data => {
        if (stale) return
        sceneRef.current?.setFigure(data)
        setReady(true)
      },
      () => !stale && setFailed(true),
    )
    return () => {
      stale = true
    }
  }, [figure])

  return {
    hostRef,
    selected,
    side,
    figure,
    ready,
    failed,
    turn: (next: Side) => {
      haptic.select()
      // Смена стороны — это взгляд на всю фигуру: выбор и наезд снимаем
      setSelected(null)
      sceneRef.current?.select(null)
      sceneRef.current?.turn(next === 'back')
    },
    changeFigure: (next: Figure) => {
      haptic.select()
      local.set(FIGURE_KEY, next)
      setFigure(next)
    },
  }
}
