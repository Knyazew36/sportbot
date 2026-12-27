import { StyleSheet, View } from 'react-native';

import { cn } from '@/shared/lib/utils';

import { Pulse } from './ScreenState';

/** Заглушка плитки на время загрузки; высоту и ширину задаёт className */
export const SkeletonTile = ({ className }: { className?: string }) => (
  <Pulse className={cn('rounded-tile bg-sb-ink/6 h-24', className)} />
);

/** Строки внутри мягкой плитки — повторяют форму RowGroup, чтобы экран не прыгал, когда придут данные */
export const SkeletonRows = ({ rows = 4 }: { rows?: number }) => (
  <View accessibilityLabel="Загрузка" accessibilityState={{ busy: true }} className="bg-sb-sheet rounded-tile overflow-hidden">
    <Pulse>
      {Array.from({ length: rows }, (_, i) => (
        <View key={i} className="min-h-16 flex-row items-center gap-3 px-4 py-3">
          {i > 0 ? <View className="bg-sb-ink/10 absolute top-0 right-0 left-[68px]" style={{ height: StyleSheet.hairlineWidth }} /> : null}
          <View className="bg-sb-ink/6 size-10 shrink-0 rounded-full" />
          <View className="flex-1 gap-2">
            <View className="bg-sb-ink/6 h-4 w-2/3 rounded-full" />
            <View className="bg-sb-ink/6 h-3 w-1/3 rounded-full" />
          </View>
        </View>
      ))}
    </Pulse>
  </View>
);
