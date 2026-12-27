import { View } from 'react-native';
import { ArrowRight, Plus } from 'lucide-react-native';

import { formatSeconds } from '@/shared/lib/hooks/use-deadline-timer';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { timerFontSize } from '@/shared/ui/kit/timer-size';
import { Ring } from '@/shared/ui/kit/Ring';
import { Clock, Text, Title } from '@/shared/ui/kit/Typography';

import { useFocusSizes } from '../model/use-focus-sizes';
import { FocusShell } from './FocusShell';
import { UnderClock } from './UnderClock';

type WarmupStartProps = {
  /** Минуты разминки — по комплексу и профилю, как resolveWarmup при создании тренировки */
  minutes: number;
};

// Заставка на время создания тренировки в базе телефона вместо лоадера: выглядит как FocusWarmup,
// но без таймера — отсчёт подхватит настоящий экран разминки. Кнопки те же, только неактивные:
// без них при подмене экрана кнопки «выскакивали» и кольцо сдвигалось
export const WarmupStart = ({ minutes }: WarmupStartProps) => {
  const sizes = useFocusSizes();
  const { colors } = useTheme();
  const total = minutes * 60;
  const time = formatSeconds(total);

  return (
    <FocusShell
      lanes={colors.warmupInk}
      actions={
        <View pointerEvents="none" className="gap-3">
          <KeyButton tone="warmup" size="xxl" icon={ArrowRight}>
            К упражнениям
          </KeyButton>
          <SoftButton variant="paper" size="lg" icon={Plus}>
            1 мин
          </SoftButton>
        </View>
      }
    >
      <View className="w-full justify-center" style={{ height: sizes.headline }}>
        <Title size="3xl" numberOfLines={1} adjustsFontSizeToFit className="text-warmup-ink w-full text-center">
          Разминка
        </Title>
      </View>
      <View className="items-center justify-center">
        <Ring value={1} size={sizes.timerRing} stroke={6} bar={colors.warmupInk} />
        <View className="absolute inset-0 items-center justify-center">
          <View>
            <Clock fontSize={timerFontSize(time, sizes.countdown, sizes.timerRing * 0.8)}>{time}</Clock>
            <UnderClock>
              <Text size="sm" tone="muted" className="tabular-nums">из {formatSeconds(total)}</Text>
            </UnderClock>
          </View>
        </View>
      </View>
    </FocusShell>
  );
};
