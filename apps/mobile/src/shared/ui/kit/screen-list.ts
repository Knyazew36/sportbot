import type { ReactNode } from 'react';

/** Строки виртуального списка Screen: плитка RowGroup, из которой смонтировано только видимое */
export type ScreenList<T> = {
  data: T[];
  keyExtractor: (item: T) => string;
  renderRow: (item: T) => ReactNode;
  /** Под последней строкой: «Показать ещё» */
  footer?: ReactNode;
};
