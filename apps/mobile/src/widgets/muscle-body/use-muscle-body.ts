import type { SkPicture } from '@shopify/react-native-skia'
import { useReducedMotion, useSharedValue } from 'react-native-reanimated'

import { useEffect, useState } from 'react'

import { haptic } from '@/shared/lib/haptics'
import { local } from '@/shared/lib/local'
import { useTheme } from '@/shared/theme/ThemeProvider'

import { loadFigure } from './figure-data'
import { bodyPalette } from './palette'
import { createBodyScene } from './scene'

const FIGURE_KEY = 'muscle-body-figure'

export type Figure = 'male' | 'female'
export type Side = 'front' | 'back'

// Состояние карты тела: выбранная мышца, сторона, фигура и живая сцена, рисующая кадры в picture
export const useMuscleBody = (levels: Readonly<Record<string, number>>, reveal = false) => {
  const { colors } = useTheme()
  const still = useReducedMotion()
  const picture = useSharedValue<SkPicture | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [side, setSide] = useState<Side>('front')
  // Пола в профиле нет: выбор фигуры помнит устройство
  const [figure, setFigure] = useState<Figure>(() => (local.get(FIGURE_KEY) === 'female' ? 'female' : 'male'))
  const [scene] = useState(() =>
    createBodyScene({
      onFrame: next => picture.set(next),
      onPick: code => {
        if (code) haptic.tap()
        setSelected(current => (code === current ? null : code))
      },
      onSide: back => setSide(back ? 'back' : 'front'),
      still,
      reveal,
    }),
  )

  useEffect(() => () => scene.dispose(), [scene])
  useEffect(() => scene.setPalette(bodyPalette(colors)), [scene, colors])
  // Уровни — раньше фигуры: первое появление должно быть уже раскрашенным
  useEffect(() => scene.setLevels(levels), [scene, levels])
  useEffect(() => scene.select(selected), [scene, selected])
  useEffect(() => scene.setFigure(loadFigure(figure === 'female')), [scene, figure])

  return {
    scene,
    picture,
    selected,
    side,
    figure,
    turn: (next: Side) => {
      // Смена стороны — это взгляд на всю фигуру: выбор и наезд снимаем
      setSelected(null)
      scene.select(null)
      scene.turn(next === 'back')
    },
    changeFigure: (next: Figure) => {
      local.set(FIGURE_KEY, next)
      setFigure(next)
    },
  }
}
