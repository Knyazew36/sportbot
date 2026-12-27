import { View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';

import { cn } from '@/shared/lib/utils';

import { useHeroColors } from './hero-tone';
import { Icon } from './Icon';

// Крупный знак состояния в круге, цвет — от карточки
export const IconBadge = ({ icon, className }: { icon: LucideIcon; className?: string }) => {
  const { soft } = useHeroColors();
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      className={cn('size-14 shrink-0 items-center justify-center rounded-full', soft, className)}
    >
      <Icon as={icon} className="size-6" />
    </View>
  );
};
