import { Skia, type SkPicture } from '@shopify/react-native-skia'
import { useReducedMotion, useSharedValue } from 'react-native-reanimated'

import { useEffect, useRef, useState } from 'react'

import { haptic } from '@/shared/lib/haptics'
import { useProfile } from '@/shared/local/entities/profile'
import { useTheme } from '@/shared/theme/ThemeProvider'

import { loadFigure } from './figure-data'
import { bodyPalette } from './palette'
import { createBodyScene } from './scene'

export type Side = 'front' | 'back'

// Состояние карты тела: выбранная мышца, сторона, фигура и живая сцена, рисующая кадры в picture
type Options = {
  reveal?: boolean
  /** Режим выбора: тап отдаётся наружу, своя выбранная мышца и наезд камеры не включаются */
  onToggle?: (code: string) => void
}

export const useMuscleBody = (levels: Readonly<Record<string, number>>, { reveal = false, onToggle }: Options = {}) => {
  // Сцена создаётся один раз, а обработчик выбора меняется с каждым рендером
  const toggleRef = useRef(onToggle)
  useEffect(() => void (toggleRef.current = onToggle))
  const { colors } = useTheme()
  const still = useReducedMotion()
  // Не null: <Picture> без картинки роняет приложение, а первый кадр появляется только после layout и профиля
  const [blank] = useState(() => {
    const recorder = Skia.PictureRecorder()
    recorder.beginRecording()
    return recorder.finishRecordingAsPicture()
  })
  const picture = useSharedValue<SkPicture>(blank)
  const [selected, setSelected] = useState<string | null>(null)
  const [side, setSide] = useState<Side>('front')
  // Фигура — по полу из профиля. Пока профиль грузится, не ставим никакую: мужская не должна мелькнуть перед женской
  const profile = useProfile()
  const isFemale = profile.isPending ? null : profile.data?.gender === 'FEMALE'
  const [scene] = useState(() =>
    createBodyScene({
      onFrame: next => picture.set(next),
      onPick: code => {
        if (code) haptic.tap()
        if (toggleRef.current) {
          if (code) toggleRef.current(code)
          return
        }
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
  useEffect(() => {
    if (isFemale !== null) scene.setFigure(loadFigure(isFemale))
  }, [scene, isFemale])

  return {
    scene,
    picture,
    selected,
    side,
    turn: (next: Side) => {
      // Смена стороны — это взгляд на всю фигуру: выбор и наезд снимаем
      setSelected(null)
      scene.select(null)
      scene.turn(next === 'back')
    },
  }
}
