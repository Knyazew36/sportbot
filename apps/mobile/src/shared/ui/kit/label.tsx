import { Children, type ReactNode } from 'react';

import { Text } from './Typography';

type TextSize = '2xs' | 'xs' | 'sm' | 'md' | 'lg';

type LabelProps = { children: ReactNode; size?: TextSize; className?: string; numberOfLines?: number };

/**
 * Подпись кнопки, чипа, вкладки: в RN строка вне Text падает. Соседние строки и числа («Ещё {n}») склеиваются
 * в один Text, элементы (иконки, счётчики) идут как есть
 */
export const Label = ({ children, ...props }: LabelProps) => {
  const nodes = Children.toArray(children);
  if (nodes.length === 0) return null;
  if (nodes.every((node) => typeof node === 'string' || typeof node === 'number')) {
    return <Text {...props}>{nodes.join('')}</Text>;
  }
  return (
    <>
      {nodes.map((node, i) =>
        typeof node === 'string' || typeof node === 'number' ? (
          <Text key={i} {...props}>
            {node}
          </Text>
        ) : (
          node
        ),
      )}
    </>
  );
};
