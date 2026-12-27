import { haptic } from '@/shared/lib/haptics';
import { cn } from '@/shared/lib/utils';

import { PRESS } from './press';
import { Pressable } from './Pressable';
import { Text } from './Typography';

const STATE = {
  off: { box: 'bg-sb-ink/6', text: 'text-sb-ink/60' },
  half: { box: 'bg-sb-tint', text: 'text-sb-blue' },
  on: { box: 'bg-sb-ink', text: 'text-sb-paper' },
} as const;

type CycleTileProps = {
  label: string;
  /** Подпись состояния второй строкой */
  caption?: string;
  state: keyof typeof STATE;
  onPress: () => void;
  accessibilityLabel: string;
  className?: string;
};

// Плитка с тремя состояниями по кругу: «нет», «частично», «да»
export const CycleTile = ({ label, caption, state, onPress, accessibilityLabel, className }: CycleTileProps) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={accessibilityLabel}
    onPress={() => {
      haptic.tap();
      onPress();
    }}
    className={cn('rounded-inner min-h-12 min-w-0 justify-center px-3 py-2', STATE[state].box, PRESS, className)}
  >
    <Text size="sm" medium className={STATE[state].text}>
      {label}
    </Text>
    {caption ? (
      <Text size="2xs" className={cn('opacity-70', STATE[state].text)}>
        {caption}
      </Text>
    ) : null}
  </Pressable>
);
