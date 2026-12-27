import { View } from 'react-native';
import { Minus, Plus, type LucideIcon } from 'lucide-react-native';

import { cn } from '@/shared/lib/utils';

import { Icon } from './Icon';
import { PRESS } from './press';
import { Pressable } from './Pressable';
import { pressTarget } from './to';
import { Poster, Unit } from './Typography';

type StepperProps = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  accessibilityLabel: string;
  size?: 'md' | 'lg';
  disabled?: boolean;
};

// Число с шагом: круглые тихие кнопки по бокам, значение крупно по центру
export const Stepper = ({
  value,
  onChange,
  min = 0,
  max = Number.POSITIVE_INFINITY,
  step = 1,
  unit,
  accessibilityLabel,
  size = 'md',
  disabled,
}: StepperProps) => {
  // Округление гасит хвосты дробного шага: 0.1 + 0.2 не должно стать 0.30000000000000004
  const change = (delta: number) => onChange(Math.min(max, Math.max(min, Math.round((value + delta) * 1000) / 1000)));

  const button = (icon: LucideIcon, label: string, delta: number, off: boolean) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${accessibilityLabel}`}
      disabled={off}
      onPress={pressTarget({ onPress: () => change(delta) })}
      className={cn(
        'bg-sb-ink/6 shrink-0 items-center justify-center rounded-full',
        size === 'lg' ? 'size-14' : 'size-11',
        PRESS,
        off && 'opacity-40',
      )}
    >
      <Icon as={icon} className={cn('text-sb-ink', size === 'lg' ? 'size-6' : 'size-[18px]')} />
    </Pressable>
  );

  return (
    <View className="flex-row items-center justify-between gap-3">
      {button(Minus, 'Уменьшить', -step, Boolean(disabled) || value <= min)}
      <View accessibilityLiveRegion="polite" className={cn('min-w-0 flex-1 items-center', disabled && 'opacity-40')}>
        <Poster size={size === 'lg' ? '2xl' : 'lg'} numberOfLines={1} className="text-sb-ink">
          {value}
          {unit ? <Unit className="text-[14px]">{` ${unit}`}</Unit> : null}
        </Poster>
      </View>
      {button(Plus, 'Увеличить', step, Boolean(disabled) || value >= max)}
    </View>
  );
};
