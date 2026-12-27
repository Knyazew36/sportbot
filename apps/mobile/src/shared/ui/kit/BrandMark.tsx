import { View } from 'react-native';
import { Play } from 'lucide-react-native';

import { cn } from '@/shared/lib/utils';

import { Icon } from './Icon';

// Цвет значка не зависит от темы: на мяте он всегда тёмный, как на иконке приложения
const MARK_INK = '#0a0a0a';

const SIZE = {
  sm: { tile: 'size-10 rounded-[14px]', icon: 'size-4' },
  lg: { tile: 'size-24 rounded-hero', icon: 'size-10' },
} as const;

// Знак с иконки приложения: мятная плитка с треугольником
export const BrandMark = ({ size = 'lg' }: { size?: keyof typeof SIZE }) => (
  <View className={cn('bg-mint items-center justify-center self-start', SIZE[size].tile)}>
    <Icon as={Play} className={cn('text-live-ink', SIZE[size].icon)} fill={MARK_INK} />
  </View>
);
