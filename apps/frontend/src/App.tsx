import { useReducedMotion } from 'motion/react'
import { RouterProvider } from 'react-router'

import { useCallback, useState } from 'react'

import { IntroSplash } from '@/widgets/intro-splash/IntroSplash'

import ServiceProvider from './app/providers/ServiceProvider'
import { router } from './app/router'

function App() {
  // Заставка один раз на запуск; кто просил систему меньше анимаций — сразу в приложение.
  // В деве не показываем: мешает при каждой перезагрузке
  const reduced = useReducedMotion()
  const [intro, setIntro] = useState(!reduced && !import.meta.env.DEV)
  const hideIntro = useCallback(() => setIntro(false), [])

  return (
    <ServiceProvider>
      <RouterProvider router={router} />
      {intro && <IntroSplash onDone={hideIntro} />}
    </ServiceProvider>
  )
}

export default App
