import type { ReactNode } from 'react';
import { View } from 'react-native';
import type { Href } from 'expo-router';

import { chunk, cn } from '@/shared/lib/utils';

import { Tile } from './Tile';
import { Poster, Text, Unit } from './Typography';

type StatTile = {
  value: ReactNode;
  unit?: string;
  label: string;
  to?: Href;
};

type StatTilesProps = {
  items: StatTile[];
  /** По умолчанию три колонки для трёх показателей, иначе две */
  columns?: 2 | 3;
  className?: string;
};

// Сетка показателей: крупное число и подпись под ним. CSS grid в RN нет — ряды с равными долями
export const StatTiles = ({ items, columns = items.length === 3 ? 3 : 2, className }: StatTilesProps) => (
  <View className={cn('gap-2', className)}>
    {chunk(items, columns).map((row) => (
      <View key={row[0]!.label} className="flex-row items-stretch gap-2">
        {row.map((item) => (
          <View key={item.label} className="min-w-0 flex-1">
            <Tile to={item.to} className={cn('grow gap-2', columns === 3 && 'px-3')}>
              <Poster size="xl" fit className="self-stretch text-sb-ink">
                {item.value}
                {item.unit ? <Unit className="text-[14px]">{` ${item.unit}`}</Unit> : null}
              </Poster>
              <Text size="xs" className="text-sb-ink/55">
                {item.label}
              </Text>
            </Tile>
          </View>
        ))}
        {/* Неполный ряд не растягивает плитку на всю ширину */}
        {Array.from({ length: columns - row.length }, (_, i) => (
          <View key={i} className="flex-1" />
        ))}
      </View>
    ))}
  </View>
);
