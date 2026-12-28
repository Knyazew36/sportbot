import { View } from 'react-native';

import { Pulse, SkeletonLine, SkeletonRows, SkeletonTile } from '@/shared/ui/kit/Skeleton';

// Профиль, пока читается: карточка с фото, плитка «Есть идея?» и список разделов
export const MeSkeleton = () => (
  <View accessibilityLabel="Загрузка" accessibilityState={{ busy: true }} className="gap-3">
    <View className="px-gutter">
      <View className="rounded-tile bg-sb-sheet p-4">
        <Pulse className="flex-row items-center gap-5">
          <View className="bg-sb-ink/6 size-20 rounded-full" />
          <View className="flex-1 gap-2.5">
            <SkeletonLine className="h-7 w-3/4" />
            <SkeletonLine className="h-3.5 w-1/2" />
          </View>
        </Pulse>
      </View>
    </View>
    <View className="px-gutter gap-3">
      <SkeletonTile className="h-20" />
      <SkeletonRows rows={5} />
    </View>
  </View>
);
