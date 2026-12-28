import { useEffect, useState } from 'react'

/**
 * Текущее время, которое обновляется раз в intervalMs. Для таймеров, что считают от момента старта:
 * свёрнутое приложение их не сбивает, после возврата время сразу верное
 */
export const useNow = (intervalMs = 1000) => {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const tick = () => setNow(Date.now())
    const id = window.setInterval(tick, intervalMs)
    // Таймеры в фоновой вкладке замедляются — при возврате обновляем сразу, не дожидаясь тика
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [intervalMs])

  return now
}
