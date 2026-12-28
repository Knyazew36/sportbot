import { View } from 'react-native';

import { Pulse, SkeletonLine, SkeletonRows, SkeletonTile } from '@/shared/ui/kit/Skeleton';

type SectionSkeletonProps = {
  /** Что под заголовком: список строк, график или пара показателей */
  shape: 'rows' | 'chart' | 'tiles';
};

// Секция статистики, пока считается: заголовок, пояснение и тело той же формы, чтобы блоки ниже не прыгали
export const SectionSkeleton = ({ shape }: SectionSkeletonProps) => (
  <View accessibilityLabel="Загрузка" accessibilityState={{ busy: true }} className="gap-2.5">
    <Pulse className="px-inset gap-2.5">
      <SkeletonLine className="h-5 w-36" />
      <SkeletonLine className="h-3 w-4/5" />
    </Pulse>
    <View className="px-gutter gap-2">
      {shape === 'rows' && <SkeletonRows rows={4} />}
      {shape === 'chart' && <SkeletonTile className="h-64" />}
      {shape === 'tiles' && (
        <View className="flex-row gap-2">
          <SkeletonTile className="flex-1" />
          <SkeletonTile className="flex-1" />
        </View>
      )}
    </View>
  </View>
);
