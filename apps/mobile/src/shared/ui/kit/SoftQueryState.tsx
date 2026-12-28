import type { ReactNode } from 'react';
import type { UseQueryResult } from '@tanstack/react-query';
import { Lock, RefreshCw } from 'lucide-react-native';

import { getApiErrorMessage, getApiErrorStatus } from '@/shared/api';

import { SoftButton } from './SoftButton';
import { SoftEmpty } from './SoftEmpty';
import { SoftScreenState } from './SoftScreenState';

type SoftQueryStateProps<T> = {
  // Не весь UseQueryResult: склейка нескольких запросов отдаёт только эти поля
  query: Pick<UseQueryResult<T>, 'data' | 'isPending' | 'isError'> & { error?: unknown; refetch: () => unknown };
  /** Данные есть, но показывать нечего */
  isEmpty?: (data: T) => boolean;
  empty?: { title?: string; description?: ReactNode; action?: ReactNode };
  /** Плиток-скелетов при загрузке */
  rows?: number;
  /** Свой скелетон — когда экран не похож на список плиток */
  loading?: ReactNode;
  /** Поля состояний загрузки, пустоты и ошибки */
  className?: string;
  children: (data: T) => ReactNode;
};

// Развилка состояний запроса в мягкой системе: загрузка, нет прав (403), ошибка с повтором, пусто, данные.
// Внутри шторки и внутри экрана одинаково — QueryState и QueryScreen фронта
export const SoftQueryState = <T,>({ query, isEmpty, empty, rows, loading, className = 'mx-gutter', children }: SoftQueryStateProps<T>) => {
  if (query.isPending) return loading ?? <SoftScreenState state="loading" rows={rows} className={className} />;

  if (query.isError) {
    if (getApiErrorStatus(query.error) === 403) {
      return <SoftEmpty icon={Lock} title="Нет доступа" description="У тебя нет права на этот раздел." className={className} />;
    }
    return (
      <SoftScreenState
        state="error"
        title="Не удалось загрузить"
        description={getApiErrorMessage(query.error)}
        className={className}
        action={
          <SoftButton variant="tonal" icon={RefreshCw} onPress={() => void query.refetch()}>
            Повторить
          </SoftButton>
        }
      />
    );
  }

  const data = query.data as T;
  if (isEmpty?.(data)) {
    return <SoftScreenState state="empty" className={className} {...empty} />;
  }

  return children(data);
};
