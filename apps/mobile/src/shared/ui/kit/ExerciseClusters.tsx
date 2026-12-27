import { Fragment, type ReactNode } from 'react';
import { View } from 'react-native';

import { supersetLabels, supersetLetter } from '@sportbot/api/lib/superset';

import { RowDividerContext, useRowDivider } from './row-divider';
import { Text } from './Typography';

type ExerciseClustersProps<T> = {
  items: T[];
  /** Строка упражнения (Row); label — «A1» у участника суперсета, иначе null */
  children: (item: T, index: number, label: string | null) => ReactNode;
};

// Строки внутри RowGroup: суперсет собран в свою подложку с подписью. RowGroup отдаёт линейку всему блоку
// ExerciseClusters разом, поэтому своим строкам раздаём её здесь
export const ExerciseClusters = <T extends { superset: number | null }>({ items, children }: ExerciseClustersProps<T>) => {
  const outer = useRowDivider();
  const labels = supersetLabels(items);
  const blocks: { superset: number | null; indexes: number[] }[] = [];
  items.forEach((item, i) => {
    const last = blocks.at(-1);
    if (last && item.superset !== null && last.superset === item.superset) last.indexes.push(i);
    else blocks.push({ superset: item.superset, indexes: [i] });
  });

  return blocks.map((block, b) => {
    const divider = outer || b > 0;
    const rows = block.indexes.map((i, n) => (
      <RowDividerContext.Provider key={i} value={block.superset === null ? divider || n > 0 : n > 0}>
        <Fragment>{children(items[i]!, i, labels[i] ?? null)}</Fragment>
      </RowDividerContext.Provider>
    ));
    if (block.superset === null) return <Fragment key={`r${block.indexes[0]}`}>{rows}</Fragment>;
    return (
      <View key={`s${block.superset}`} className="bg-sb-ink/4 rounded-inner m-1.5">
        <Text size="xs" className="font-sans-bold px-2.5 pt-2.5 text-sb-ink/55">
          Суперсет {supersetLetter(block.superset)}
        </Text>
        {rows}
      </View>
    );
  });
};
