import { View } from 'react-native';

import { VACUUM_LEVELS } from '@sportbot/api/entities/vacuum';

import { haptic } from '@/shared/lib/haptics';
import { cn } from '@/shared/lib/utils';
import { PRESS } from '@/shared/ui/kit/press';
import { Pressable } from '@/shared/ui/kit/Pressable';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { Poster } from '@/shared/ui/kit/Typography';

// Уровень предлагает приложение, но взять можно любой: выбранный станет уровнем последнего занятия в этой позе
export const LevelPicker = ({ value, onChange }: { value: number; onChange: (level: number) => void }) => (
  <SoftSection title="Уровень" aside="можно выбрать другой">
    <View accessibilityRole="radiogroup" accessibilityLabel="Уровень" className="flex-row gap-1.5">
      {VACUUM_LEVELS.map(({ level }) => (
        <Pressable
          key={level}
          accessibilityRole="radio"
          accessibilityState={{ checked: level === value }}
          accessibilityLabel={`Уровень ${level}`}
          hitSlop={{ top: 4, bottom: 4 }}
          onPress={() => {
            haptic.tap();
            onChange(level);
          }}
          className={cn(
            'min-h-11 min-w-0 flex-1 items-center justify-center rounded-full',
            level === value ? 'bg-sb-ink' : 'bg-sb-ink/6',
            PRESS,
          )}
        >
          <Poster size="sm" numeric className={level === value ? 'text-sb-paper' : 'text-sb-ink/70'}>
            {String(level)}
          </Poster>
        </Pressable>
      ))}
    </View>
  </SoftSection>
);
