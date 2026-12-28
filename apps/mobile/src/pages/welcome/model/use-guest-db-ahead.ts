import { useEffect } from 'react'

import { prepareGuestDbAhead } from '@/shared/db'

// Заливка справочника занимает JS-поток: сначала даём экрану отрисоваться
const DELAY_MS = 300

export const useGuestDbAhead = () => {
  useEffect(() => {
    const timer = setTimeout(() => void prepareGuestDbAhead(), DELAY_MS)
    return () => clearTimeout(timer)
  }, [])
}
