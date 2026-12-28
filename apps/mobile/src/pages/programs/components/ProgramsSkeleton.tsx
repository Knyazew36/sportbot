import { View } from 'react-native';

import { Pulse, SkeletonLine, SkeletonTile } from '@/shared/ui/kit/Skeleton';

import { ActiveProgramSkeleton } from './ActiveProgramSkeleton';

// Программы, пока читается список: активная программа и три пути к другой
export const ProgramsSkeleton = () => (
  <View className="gap-6">
    <ActiveProgramSkeleton />
    <View className="gap-3">
      <Pulse className="px-5 py-1">
        <SkeletonLine className="h-5 w-44" />
      </Pulse>
      <View className="px-gutter gap-2.5">
        <View className="flex-row gap-2.5">
          <SkeletonTile className="h-32 flex-1" />
          <SkeletonTile className="h-32 flex-1" />
        </View>
        <SkeletonTile className="h-20" />
      </View>
    </View>
  </View>
);
