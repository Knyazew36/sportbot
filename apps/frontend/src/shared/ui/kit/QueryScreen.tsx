import type { UseQueryResult } from '@tanstack/react-query'
import { RefreshCwIcon } from 'lucide-react'

import type { ReactNode } from 'react'

import { ScreenState } from './ScreenState'
import { SoftButton } from './SoftButton'

type QueryScreenProps<T> = {
  // refetch — любой: экран из нескольких запросов повторяет их все разом
  query: Pick<UseQueryResult<T>, 'data' | 'isPending' | 'isError' | 'isRefetching'> & { refetch: () => unknown }
  /** Пустые данные: показать подсказку вместо children */
  isEmpty?: (data: T) => boolean
  empty?: { title?: string; description?: ReactNode; action?: ReactNode }
  /** Строк-скелетов при загрузке */
  rows?: number
  /** Свой скелетон — когда экран не похож на список плиток */
  loading?: ReactNode
  /** Поля состояний загрузки, пустоты и ошибки */
  className?: string
  children: (data: T) => ReactNode
}

// Три состояния любого экрана данных (frontend-tz, раздел 15) в стиле Mini App: загрузка, пусто, ошибка с «Повторить»
export const QueryScreen = <T,>({ query, isEmpty, empty, rows, loading, className = 'mx-gutter', children }: QueryScreenProps<T>) => {
  if (query.isPending) {
    if (loading) return <>{loading}</>
    return (
      <ScreenState
        state='loading'
        rows={rows}
        className={className}
      />
    )
  }

  if (query.isError) {
    return (
      <ScreenState
        state='error'
        className={className}
        action={
          <SoftButton
            variant='tonal'
            onClick={() => void query.refetch()}
            disabled={query.isRefetching}
          >
            <RefreshCwIcon aria-hidden />
            Повторить
          </SoftButton>
        }
      />
    )
  }

  const data = query.data as T
  if (isEmpty?.(data)) {
    return (
      <ScreenState
        state='empty'
        className={className}
        title={empty?.title}
        description={empty?.description}
        action={empty?.action}
      />
    )
  }

  return <>{children(data)}</>
}
