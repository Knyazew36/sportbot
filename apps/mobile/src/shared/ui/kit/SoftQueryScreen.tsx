import type { ComponentProps, ReactNode } from 'react';

import { Screen } from './Screen';
import { SoftQueryState } from './SoftQueryState';

type SoftQueryScreenProps<T> = Omit<ComponentProps<typeof SoftQueryState<T>>, 'children'> & {
  fullscreen?: boolean;
  /** Шапка на время загрузки и ошибки, чтобы «Назад» было всегда */
  header?: ReactNode;
  children: (data: T) => ReactNode;
};

// Экран-обёртка: загрузка и ошибка — на своём Screen, данные — как есть (страница рисует свой Screen)
export const SoftQueryScreen = <T,>({ query, fullscreen, header, children, ...props }: SoftQueryScreenProps<T>) => {
  if (!query.isPending && !query.isError) return children(query.data as T);

  return (
    <Screen fullscreen={fullscreen} header={header} scroll={false}>
      <SoftQueryState query={query} {...props}>
        {children}
      </SoftQueryState>
    </Screen>
  );
};
