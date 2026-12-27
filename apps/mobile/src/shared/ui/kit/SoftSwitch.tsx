import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { haptic } from '@/shared/lib/haptics';
import { cn } from '@/shared/lib/utils';
import { useTheme } from '@/shared/theme/ThemeProvider';

import { SLIDE } from './motion';
import { Pressable } from './Pressable';

type SoftSwitchProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  className?: string;
};

// Круглый тумблер. hitSlop расширяет цель нажатия до 44pt
export const SoftSwitch = ({ checked, onCheckedChange, disabled, accessibilityLabel, className }: SoftSwitchProps) => {
  const { scheme } = useTheme();
  const x = useSharedValue(checked ? 20 : 0);

  useEffect(() => {
    x.set(withTiming(checked ? 20 : 0, { ...SLIDE, duration: 200 }));
  }, [checked, x]);

  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      hitSlop={8}
      onPress={() => {
        haptic.tap();
        onCheckedChange(!checked);
      }}
      className={cn('h-7 w-12 shrink-0 rounded-full p-0.5', checked ? 'bg-sb-blue' : 'bg-sb-ink/15', disabled && 'opacity-40', className)}
    >
      <Animated.View className="size-6" style={thumb}>
        <View className={cn('flex-1 rounded-full', scheme === 'dark' ? 'bg-sb-ink' : 'bg-sb-sheet')} />
      </Animated.View>
    </Pressable>
  );
};
