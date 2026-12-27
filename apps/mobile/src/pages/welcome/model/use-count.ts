import { useEffect, useState } from 'react'

/** Счёт от from до to за ms — цифра на кадре */
export const useCount = (from: number, to: number, ms: number) => {
  const [value, setValue] = useState(from)

  useEffect(() => {
    const started = Date.now()
    const timer = setInterval(() => {
      const passed = Math.min(1, (Date.now() - started) / ms)
      setValue(Math.round(from + (to - from) * passed))
      if (passed === 1) clearInterval(timer)
    }, 50)
    return () => clearInterval(timer)
  }, [from, to, ms])

  return value
}
