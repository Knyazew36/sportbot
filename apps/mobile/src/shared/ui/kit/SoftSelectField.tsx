import { useState } from 'react';
import { ChevronDown } from 'lucide-react-native';

import { haptic } from '@/shared/lib/haptics';
import { cn } from '@/shared/lib/utils';

import { ChoiceGroup, ChoiceTile } from './ChoiceTile';
import { Icon } from './Icon';
import { PRESS } from './press';
import { Pressable } from './Pressable';
import { Sheet } from './Sheet';
import { Text } from './Typography';

type SoftSelectFieldProps = {
  options: readonly { value: string; label: string }[];
  value: string;
  onValueChange: (value: string) => void;
  /** Заголовок шторки и подпись для скринридера */
  ariaLabel?: string;
  placeholder?: string;
  className?: string;
};

// Выбор из списка одной строкой (SelectField фронта): варианты открываются шторкой
export const SoftSelectField = ({
  options,
  value,
  onValueChange,
  ariaLabel = 'Выбрать',
  placeholder = 'Выбрать',
  className,
}: SoftSelectFieldProps) => {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={ariaLabel}
        onPress={() => {
          haptic.tap();
          setOpen(true);
        }}
        className={cn('rounded-field bg-sb-ink/6 h-14 flex-row items-center justify-between gap-2 px-4', PRESS, className)}
      >
        <Text size="lg" numberOfLines={1} className={cn('min-w-0 flex-1', current ? 'text-sb-ink' : 'text-sb-ink/35')}>
          {current?.label ?? placeholder}
        </Text>
        <Icon as={ChevronDown} className="size-4 shrink-0 text-sb-ink/55" />
      </Pressable>
      <Sheet open={open} onOpenChange={setOpen} title={ariaLabel}>
        <ChoiceGroup accessibilityLabel={ariaLabel} className="pb-2">
          {options.map((o) => (
            <ChoiceTile
              key={o.value}
              title={o.label}
              selected={o.value === value}
              onSelect={() => {
                onValueChange(o.value);
                setOpen(false);
              }}
            />
          ))}
        </ChoiceGroup>
      </Sheet>
    </>
  );
};
