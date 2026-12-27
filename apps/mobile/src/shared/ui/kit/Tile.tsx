import type { ReactNode } from 'react';
import { View } from 'react-native';

import { cn } from '@/shared/lib/utils';

import { PRESS } from './press';
import { Pressable } from './Pressable';
import { isPressable, pressTarget, type PressTarget } from './to';
import { TextClassContext } from './Typography';

const TONE = {
  sheet: 'bg-sb-sheet',
  outline: 'border-sb-ink/15 border-[1.5px]',
  accent: 'bg-sb-tint',
} as const;

type TileProps = PressTarget & {
  tone?: keyof typeof TONE;
  children: ReactNode;
  className?: string;
  accessibilityLabel?: string;
};

// Тихая плитка-поверхность ленты. С `to` или `onPress` нажимается целиком
export const Tile = ({ tone = 'sheet', to, onPress, children, className, accessibilityLabel }: TileProps) => {
  const classes = cn('rounded-tile p-4', TONE[tone], className);

  return (
    // Цвет текста сбрасываем: плитка внутри цветной карточки не должна наследовать её чернила
    <TextClassContext.Provider value="text-sb-ink">
      {isPressable({ to, onPress }) ? (
        <Pressable
          accessibilityRole={to ? 'link' : 'button'}
          accessibilityLabel={accessibilityLabel}
          onPress={pressTarget({ to, onPress })}
          className={cn(classes, PRESS)}
        >
          {children}
        </Pressable>
      ) : (
        <View accessibilityLabel={accessibilityLabel} className={classes}>
          {children}
        </View>
      )}
    </TextClassContext.Provider>
  );
};
