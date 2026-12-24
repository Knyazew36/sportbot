import { useBlocker } from 'react-router'

import { useEffect, useRef } from 'react'

import { useScreenChrome } from '@/shared/ui/kit/screen-chrome'

/**
 * Перехват ухода с экрана: кнопка «Назад» мессенджера, а в браузере — «Назад» и свайп от края.
 * Обычные переходы по ссылкам и navigate() не трогает. null — перехват выключен
 */
export const useLeaveGuard = (onBack: (() => void) | null) => {
  const { setOnBack } = useScreenChrome()
  const active = onBack !== null
  // Обработчик новый каждый рендер, а вызвать его на одно «Назад» нужно ровно один раз — в зависимости не кладём
  const latest = useRef(onBack)
  useEffect(() => {
    latest.current = onBack
  })

  useEffect(() => {
    if (!active) return
    setOnBack(() => latest.current?.())
    return () => setOnBack(null)
  }, [active, setOnBack])

  const blocker = useBlocker(
    ({ historyAction, currentLocation, nextLocation }) =>
      active && historyAction === 'POP' && currentLocation.pathname !== nextLocation.pathname,
  )
  useEffect(() => {
    if (blocker.state !== 'blocked') return
    blocker.reset()
    latest.current?.()
  }, [blocker])
}
