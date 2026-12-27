import { View } from 'react-native';
import { Pause, Play } from 'lucide-react-native';

import { haptic } from '@/shared/lib/haptics';
import { cn } from '@/shared/lib/utils';

import { Icon } from './Icon';
import { PRESS } from './press';
import { Pressable } from './Pressable';
import { Ring } from './Ring';
import { Poster } from './Typography';

type SoftTimerButtonProps = {
  /** Осталось секунд */
  left: number;
  total: number;
  paused: boolean;
  onToggle: () => void;
  className?: string;
};

// Таймер удержания, совмещённый с управлением (TimerButton фронта): кольцо вокруг кнопки паузы, секунды на ней
export const SoftTimerButton = ({ left, total, paused, onToggle, className }: SoftTimerButtonProps) => {
  const seconds = Math.max(left, 0);
  const text = paused ? 'text-sb-ink' : 'text-sb-paper';

  return (
    <View className={cn('size-[124px] shrink-0', className)}>
      <Ring
        value={total > 0 ? seconds / total : 0}
        sweep={paused || total <= 0 ? undefined : { to: 0, ms: seconds * 1000 }}
        size={124}
        stroke={6}
        className="absolute inset-0"
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={paused ? `Продолжить, осталось ${seconds} секунд` : `Пауза, осталось ${seconds} секунд`}
        onPress={() => {
          haptic.tap();
          onToggle();
        }}
        className={cn('absolute inset-[18px] items-center justify-center rounded-full', paused ? 'bg-sb-ink/6' : 'bg-sb-blue', PRESS)}
      >
        <Poster size="xl" maxFontSizeMultiplier={1} className={text}>
          {seconds}
        </Poster>
        <Icon as={paused ? Play : Pause} className={cn('mt-0.5 size-4', text)} />
      </Pressable>
    </View>
  );
};
