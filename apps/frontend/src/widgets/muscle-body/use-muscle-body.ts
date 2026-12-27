import { useProfile } from '@sportbot/api/entities/profile'

import { useEffect, useRef, useState } from 'react'

import { haptic } from '@/shared/miniapp'

import { loadFigure } from './figure-data'
import { type BodyScene, createBodyScene } from './scene'

export type Side = 'front' | 'back'

// Состояние карты тела: выбранная мышца, сторона, фигура и живая сцена в контейнере hostRef
type Options = {
  reveal?: boolean
  /** Режим выбора: тап отдаётся наружу, своя выбранная мышца и наезд камеры не включаются */
  onToggle?: (code: string) => void
}

export const useMuscleBody = (levels: Readonly<Record<string, number>>, { reveal = false, onToggle }: Options = {}) => {
  // Сцена создаётся один раз, а обработчик выбора меняется с каждым рендером
  const toggleRef = useRef(onToggle)
  useEffect(() => void (toggleRef.current = onToggle))
  const hostRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<BodyScene | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [side, setSide] = useState<Side>('front')
  // Фигура — по полу из профиля. Пока профиль грузится, не ставим никакую: мужская не должна мелькнуть перед женской
  const profile = useProfile()
  const isFemale = profile.isPending ? null : profile.data?.gender === 'FEMALE'
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (failed || !hostRef.current) return
    try {
      sceneRef.current = createBodyScene(hostRef.current, {
        onPick: code => {
          if (code) haptic.select()
          if (toggleRef.current) {
            if (code) toggleRef.current(code)
            return
          }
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
    if (isFemale === null) return
    let stale = false
    loadFigure(isFemale).then(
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
  }, [isFemale])

  return {
    hostRef,
    selected,
    side,
    ready,
    failed,
    turn: (next: Side) => {
      haptic.select()
      // Смена стороны — это взгляд на всю фигуру: выбор и наезд снимаем
      setSelected(null)
      sceneRef.current?.select(null)
      sceneRef.current?.turn(next === 'back')
    },
  }
}
