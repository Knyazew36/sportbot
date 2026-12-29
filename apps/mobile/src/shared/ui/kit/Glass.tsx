import { Platform, StyleSheet, View, type ViewProps } from 'react-native';
import { BlurView } from 'expo-blur';

import { cn } from '@/shared/lib/utils';
import { useTheme } from '@/shared/theme/ThemeProvider';

import type { BlurTarget } from './screen-chrome';

type GlassProps = ViewProps & {
  /** Что размываем. Без цели на Android остаётся только полупрозрачная заливка */
  target?: BlurTarget | null;
  /** Заливка поверх размытия — как bg-background/85 у липких полос фронта */
  tone?: string;
  /** Размывать и на Android — там, где под полосу уезжает контент и это видно */
  blurOnAndroid?: boolean;
  className?: string;
};

// Матовое стекло липких полос — порт backdrop-blur-glass фронта (--blur-glass: 14px).
// На Android радиус = intensity / blurReductionFactor (4), отсюда 56. Заливку кладём своим слоем:
// tint expo-blur своих цветов темы не знает.
// Живое размытие на Android стоит кадров при скролле, а под заливкой 85–90% его не видно: там по умолчанию
// только сплошная заливка. Класс берём без прозрачности: собранный на лету (/95) Uniwind не генерирует
export const Glass = ({ target, tone = 'bg-background/85', blurOnAndroid, children, ...props }: GlassProps) => {
  const { scheme } = useTheme();
  const solid = Platform.OS === 'android' && !blurOnAndroid;
  return (
    <View {...props}>
      {solid ? null : (
        <BlurView
          blurTarget={target ?? undefined}
          blurMethod={target ? 'dimezisBlurViewSdk31Plus' : 'none'}
          intensity={56}
          tint={scheme}
          style={StyleSheet.absoluteFill}
        />
      )}
      <View pointerEvents="none" className={cn('absolute inset-0', solid ? tone.replace(/\/\d+$/, '') : tone)} />
      {children}
    </View>
  );
};
