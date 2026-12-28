import { View } from 'react-native';

import { Rail, RailItem } from '@/shared/ui/kit/Rail';
import { Pulse, SkeletonLine, SkeletonTile } from '@/shared/ui/kit/Skeleton';

const WEEK = Array.from({ length: 7 }, (_, i) => i);
const EXERCISES = [0, 1, 2];

// Главная, пока читается день: те же блоки и отступы, что у тренировочного дня, — экран не прыгает.
// Карточка нейтральная: цвет означает состояние дня, а его ещё не знаем
export const TodaySkeleton = () => (
  <View accessibilityLabel="Загрузка" accessibilityState={{ busy: true }} className="gap-6">
    <Pulse className="gap-5">
      <View className="px-inset gap-2 py-1">
        <SkeletonLine className="h-3.5 w-32" />
        <SkeletonLine className="h-7 w-52" />
      </View>
      <View className="gap-3">
        <View className="px-inset flex-row">
          {WEEK.map((i) => (
            <View key={i} className="flex-1 items-center gap-2">
              <SkeletonLine className="h-2.5 w-5" />
              <View className="bg-sb-ink/6 size-10 rounded-full" />
            </View>
          ))}
        </View>
        <SkeletonLine className="mt-[3px] mb-1.5 h-3 w-28 self-center" />
      </View>
    </Pulse>

    <View className="mx-gutter rounded-hero bg-sb-sheet p-5">
      <Pulse className="gap-5">
        <View className="flex-row items-center justify-between">
          <SkeletonLine className="h-7 w-36" />
          <View className="bg-sb-ink/6 size-10 rounded-full" />
        </View>
        <View className="gap-2.5">
          <SkeletonLine className="my-1 h-8 w-3/5" />
          <SkeletonLine className="my-[1.5px] h-4 w-4/5" />
        </View>
        <View className="flex-row flex-wrap gap-x-4 gap-y-2.5">
          <SkeletonLine className="h-4 w-28" />
          <SkeletonLine className="h-4 w-24" />
          <SkeletonLine className="h-4 w-32" />
        </View>
        <SkeletonLine className="rounded-tile h-16 w-full" />
      </Pulse>
    </View>

    <View className="gap-3">
      <Pulse className="px-5 py-1">
        <SkeletonLine className="h-5 w-44" />
      </Pulse>
      <Rail>
        {EXERCISES.map((i) => (
          <RailItem key={i} className="w-[150px]">
            <SkeletonTile className="h-[148px]" />
          </RailItem>
        ))}
      </Rail>
    </View>
  </View>
);
