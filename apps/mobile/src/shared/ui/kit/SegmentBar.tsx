import { View } from 'react-native';

import { cn } from '@/shared/lib/utils';

import { useHeroColors } from './hero-tone';

type SegmentBarProps = {
  total: number;
  done: number;
  className?: string;
};

// Больше — полоса читается лучше сплошной
const MAX_SEGMENTS = 12;

// Ход по шагам чернилами карточки (вне HeroCard — sb-ink). Украшение: число «сделано из» подписано рядом
export const SegmentBar = ({ total, done, className }: SegmentBarProps) => {
  const { fill, solid } = useHeroColors();

  if (total > MAX_SEGMENTS) {
    return (
      <View importantForAccessibility="no-hide-descendants" className={cn('h-2 overflow-hidden rounded-full', fill, className)}>
        <View className={cn('h-full rounded-full', solid)} style={{ width: `${Math.min(100, (done / total) * 100)}%` }} />
      </View>
    );
  }

  return (
    <View importantForAccessibility="no-hide-descendants" className={cn('flex-row gap-1.5', className)}>
      {Array.from({ length: total }, (_, i) => (
        <View key={i} className={cn('h-2 flex-1 rounded-full', i < done ? solid : fill)} />
      ))}
    </View>
  );
};
