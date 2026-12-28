import { View } from 'react-native';

import { Rail, RailItem } from '@/shared/ui/kit/Rail';
import { Pulse, SkeletonLine, SkeletonTile } from '@/shared/ui/kit/Skeleton';

const COMPLEXES = [0, 1, 2];

// Активная программа, пока читается: карточка и очередь той же формы. Карточка нейтральная, как на «Сегодня»
export const ActiveProgramSkeleton = () => (
  <View accessibilityLabel="Загрузка" accessibilityState={{ busy: true }} className="gap-6">
    <View className="mx-gutter rounded-hero bg-sb-sheet p-5">
      <Pulse className="gap-5">
        <View className="gap-2.5">
          <SkeletonLine className="h-3.5 w-32" />
          <SkeletonLine className="h-7 w-3/4" />
        </View>
        <View className="flex-row gap-8">
          <SkeletonLine className="h-10 w-20" />
          <SkeletonLine className="h-10 w-20" />
        </View>
        <SkeletonLine className="h-11 w-40" />
      </Pulse>
    </View>
    <Rail>
      {COMPLEXES.map((i) => (
        <RailItem key={i} className="w-[150px]">
          <SkeletonTile className="h-[148px]" />
        </RailItem>
      ))}
    </Rail>
  </View>
);
