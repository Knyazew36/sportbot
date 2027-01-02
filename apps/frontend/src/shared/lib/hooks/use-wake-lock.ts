import { useEffect } from 'react'

/** Не даёт экрану погаснуть, пока active. Где Wake Lock нет или в нём отказано — просто ничего не делает */
export const useWakeLock = (active: boolean) => {
  useEffect(() => {
    if (!active || !navigator.wakeLock) return
    let lock: WakeLockSentinel | undefined
    let disposed = false

    // Свёрнутая вкладка отпускает блокировку сама — берём заново по возвращении
    const request = () => {
      if (document.hidden) return
      navigator.wakeLock
        .request('screen')
        .then(next => {
          if (disposed) void next.release()
          else lock = next
        })
        .catch(() => undefined)
    }

    request()
    document.addEventListener('visibilitychange', request)
    return () => {
      disposed = true
      document.removeEventListener('visibilitychange', request)
      void lock?.release().catch(() => undefined)
    }
  }, [active])
}
