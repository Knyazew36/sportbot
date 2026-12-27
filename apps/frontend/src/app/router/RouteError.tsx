import * as Sentry from '@sentry/react'
import { RefreshCwIcon } from 'lucide-react'
import { isRouteErrorResponse, useRouteError } from 'react-router'

import { useEffect } from 'react'

import NotFoundPage from '@/pages/not-found/NotFoundPage'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { SoftEmpty } from '@/shared/ui/kit/SoftEmpty'

// Граница ошибок роутера: исключение в рендере страницы, в loader или сбой загрузки чанка.
// Без неё приложение показывает белый экран
const RouteError = () => {
  const error = useRouteError()

  // Роутер перехватывает ошибку сам, до глобальных обработчиков она не доходит
  useEffect(() => {
    if (!isRouteErrorResponse(error)) Sentry.captureException(error)
  }, [error])

  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />

  console.error(error)

  return (
    <div className='bg-background mx-auto flex min-h-svh max-w-[440px] flex-col justify-center p-4'>
      <SoftEmpty
        tone='error'
        title='Что-то пошло не так'
        // Частая причина — вышла новая версия, а вкладка просит уже удалённый чанк: помогает перезагрузка
        description='Страница не открылась. Обнови её — если ошибка повторится, попробуй позже.'
        action={
          <KeyButton
            icon={RefreshCwIcon}
            onClick={() => window.location.reload()}
          >
            Обновить страницу
          </KeyButton>
        }
      />
    </div>
  )
}

export default RouteError
