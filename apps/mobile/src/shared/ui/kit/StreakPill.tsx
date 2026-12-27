import { View } from 'react-native';
import type { Href } from 'expo-router';
import { Flame } from 'lucide-react-native';

import { cn } from '@/shared/lib/utils';

import { Icon } from './Icon';
import { PRESS } from './press';
import { Pressable } from './Pressable';
import { pressTarget } from './to';
import { Poster } from './Typography';

type StreakPillProps = {
  count: number;
  /** Куда ведёт пилюля; без адреса — просто показатель */
  to?: Href;
  ariaLabel: string;
  className?: string;
};

// Серия одной чернильной пилюлей: видна сразу, но не занимает отдельный блок
export const StreakPill = ({ count, to, ariaLabel, className }: StreakPillProps) => {
  const classes = cn('bg-sb-ink h-10 shrink-0 flex-row items-center gap-1.5 rounded-full pr-3.5 pl-2.5', className);
  const content = (
    <>
      <Icon as={Flame} strokeWidth={2.2} className="size-[18px] text-sb-paper" />
      <Poster size="sm" maxFontSizeMultiplier={1.2} className="text-sb-paper">
        {count}
      </Poster>
    </>
  );

  if (!to) {
    return (
      <View accessible accessibilityRole="image" accessibilityLabel={ariaLabel} className={classes}>
        {content}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={ariaLabel}
      hitSlop={4}
      onPress={pressTarget({ to })}
      className={cn(classes, PRESS)}
    >
      {content}
    </Pressable>
  );
};
