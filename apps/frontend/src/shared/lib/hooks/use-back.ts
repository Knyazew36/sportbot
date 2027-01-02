import { useNavigate } from 'react-router'

/** Шаг назад по истории. Экран открыли сразу (ссылка из бота) и назад некуда — на запасной адрес */
export const useBack = (fallback: string) => {
  const navigate = useNavigate()

  return () => {
    // idx — номер записи в истории приложения, его ведёт react-router
    const { idx } = (window.history.state ?? {}) as { idx?: number }
    if (idx) return void navigate(-1)
    void navigate(fallback, { replace: true })
  }
}
