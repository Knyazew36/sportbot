import type { UseQueryResult } from '@tanstack/react-query'
import { LockIcon, RefreshCwIcon } from 'lucide-react'

import type { ReactNode } from 'react'

import { getApiErrorMessage, getApiErrorStatus } from '@/shared/api'

import { ScreenState } from './ScreenState'
import { SoftButton } from './SoftButton'
import { SoftEmpty } from './SoftEmpty'

type QueryStateProps<T> = {
  query: UseQueryResult<T>
  children: (data: T) => ReactNode
}

// Состояния запроса внутри шторки: в отличие от QueryScreen показывает текст ошибки сервера и «нет доступа» (403)
export const QueryState = <T,>({ query, children }: QueryStateProps<T>) => {
  if (query.isPending)
    return (
      <ScreenState
        state='loading'
        className='px-gutter pb-6'
      />
    )

  if (query.isError) {
    if (getApiErrorStatus(query.error) === 403)
      return (
        <SoftEmpty
          icon={LockIcon}
          title='Нет доступа'
          description='У тебя нет права на этот раздел.'
        />
      )

    return (
      <SoftEmpty
        tone='error'
        title='Не удалось загрузить'
        description={getApiErrorMessage(query.error)}
        action={
          <SoftButton
            variant='tonal'
            onClick={() => void query.refetch()}
          >
            <RefreshCwIcon aria-hidden />
            Повторить
          </SoftButton>
        }
      />
    )
  }

  return children(query.data)
}
