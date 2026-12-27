import { useLocation, useNavigate, useSearchParams } from 'react-router'

import { useEffect, useRef } from 'react'

import { useScreenChrome } from '@/shared/ui/kit/screen-chrome'

const PARAM = 'pick'

// Страница выбора мышц живёт поверх своего экрана отдельным шагом истории: «Назад» её закрывает,
// а фильтры и прокрутка экрана под ней не теряются
export const useMusclePage = (onApply: (codes: string[]) => void) => {
  const [params, setParams] = useSearchParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const { setOnBack } = useScreenChrome()
  const opened = params.get(PARAM) === 'muscles'
  const pending = useRef<string[] | null>(null)

  const open = () =>
    setParams(
      prev => {
        prev.set(PARAM, 'muscles')
        return prev
      },
      { state: { musclePage: true }, preventScrollReset: true },
    )

  const close = () => {
    // Открыли по ссылке или перезагрузили — шага назад нет, просто убираем параметр
    if (state?.musclePage) return void navigate(-1)
    setParams(
      prev => {
        prev.delete(PARAM)
        return prev
      },
      { replace: true, preventScrollReset: true },
    )
  }

  // Выбор отдаём уже после возврата: фильтры в адресе, и шаг назад затёр бы изменение
  useEffect(() => {
    if (opened || !pending.current) return
    onApply(pending.current)
    pending.current = null
  }, [opened]) // eslint-disable-line react-hooks/exhaustive-deps

  const closeRef = useRef(close)
  useEffect(() => void (closeRef.current = close))
  useEffect(() => {
    if (!opened) return
    setOnBack?.(() => closeRef.current())
    return () => setOnBack?.(null)
  }, [opened, setOnBack])

  return {
    opened,
    open,
    close,
    apply: (codes: string[]) => {
      pending.current = codes
      close()
    },
  }
}
