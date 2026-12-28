import { View } from 'react-native';

import { Pulse, SkeletonLine, SkeletonRows } from '@/shared/ui/kit/Skeleton';

// Выдача справочника, пока читается: «Найдено» и строки списка
export const CatalogSkeleton = () => (
  <View className="gap-3">
    <Pulse className="px-2 py-1">
      <SkeletonLine className="h-3.5 w-24" />
    </Pulse>
    <SkeletonRows rows={7} />
  </View>
);
