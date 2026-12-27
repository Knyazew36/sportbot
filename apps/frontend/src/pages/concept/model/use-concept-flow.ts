import { useEffect, useState } from 'react'

import { type DayState, PROGRESS_START_SECONDS } from './concept-data'

const isDark = () => document.documentElement.classList.contains('dark')

// Состояние концепта: какой день показываем, тема и идущее время тренировки
export const useConceptFlow = () => {
  const [state, setState] = useState<DayState>('training')
  const [dark, setDark] = useState(isDark)
  const [elapsed, setElapsed] = useState(PROGRESS_START_SECONDS)

  // Тему меняем на корне: производные токены (--background, --canvas) считаются только там.
  // Уходя со страницы, возвращаем ту, с которой пришли
  useEffect(() => {
    const initial = isDark()
    return () => void document.documentElement.classList.toggle('dark', initial)
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  // Время идёт только в состоянии «идёт»: так видно, что карточка живая, а не картинка
  useEffect(() => {
    if (state !== 'progress') return
    const timer = setInterval(() => setElapsed(s => s + 1), 1000)
    return () => clearInterval(timer)
  }, [state])

  const clock = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, '0')}`

  return { state, setState, dark, toggleDark: () => setDark(d => !d), clock }
}
