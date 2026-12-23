import { View } from 'react-native';
import { Play } from 'lucide-react-native';

import { cn } from '@/shared/lib/utils';

import { Icon } from './Icon';

// Цвет значка не зависит от темы: на мяте он всегда тёмный, как на иконке приложения
const MARK_INK = '#0a0a0a';

const SIZE = {
  sm: { box: 'mr-1 mb-1 size-10', shadow: 'translate-x-1 translate-y-1', tile: 'size-10 border-2', icon: 'size-4' },
  lg: { box: 'mr-2 mb-2 size-24', shadow: 'translate-x-2 translate-y-2', tile: 'size-24 border-4', icon: 'size-10' },
} as const;

// Знак с иконки приложения: мятный квадрат с треугольником и жёсткой тенью
export const BrandMark = ({ size = 'lg' }: { size?: keyof typeof SIZE }) => (
  <View className={cn('self-start', SIZE[size].box)}>
    <View className={cn('bg-sb-ink absolute inset-0', SIZE[size].shadow)} />
    <View className={cn('bg-mint border-live-ink items-center justify-center', SIZE[size].tile)}>
      <Icon as={Play} className={cn('text-live-ink', SIZE[size].icon)} fill={MARK_INK} />
    </View>
  </View>
);
