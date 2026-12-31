import { View } from 'react-native';
import { ArrowRight, Plus } from 'lucide-react-native';

import { type DeadlineTimer, formatSeconds, useTimerClock } from '@/shared/lib/hooks/use-deadline-timer';
import { cn } from '@/shared/lib/utils';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Ring } from '@/shared/ui/kit/Ring';
import { Clock, Text, Title } from '@/shared/ui/kit/Typography';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { timerFontSize } from '@/shared/ui/kit/timer-size';

import { useFocusSizes } from '../model/use-focus-sizes';
import { FocusShell } from './FocusShell';
import { TimeBumps, useTimeBumps } from './TimeBumps';
import { UnderClock } from './UnderClock';

type FocusWarmupProps = {
  timer: DeadlineTimer;
  /** К экрану упражнения: разминка сворачивается, отсчёт идёт и виден на кнопке в футере */
  onClose: () => void;
};

// Разминка перед первым упражнением: обратный отсчёт на весь экран, как отдых, но коралловый — экраны похожи,
// и цвет сразу говорит, какой из них открыт. Сама не закрывается — по окончании ждёт «К упражнениям».
// Подход отсюда не начинается: сначала экран упражнения
export const FocusWarmup = ({ timer, onClose }: FocusWarmupProps) => {
  const sizes = useFocusSizes();
  const { colors } = useTheme();
  const { left, fraction, sweep } = useTimerClock(timer);
  const over = timer.status === 'running' && left <= 0;
  const bumps = useTimeBumps();
  const time = formatSeconds(left);
  const addMinute = () => {
    timer.add(60);
    bumps.bump();
  };

  return (
    <FocusShell
      lanes={over ? colors.ink : colors.warmupInk}
      actions={
        <>
          <KeyButton tone={over ? 'mint' : 'warmup'} size="xxl" icon={ArrowRight} onPress={onClose}>
            К упражнениям
          </KeyButton>
          <SoftButton variant="quiet" size="lg" icon={Plus} disabled={over} onPress={addMinute}>
            1 мин
          </SoftButton>
        </>
      }
    >
      {/* Заголовок по центру над кольцом, как «Отдых»: высота постоянная, кольцо не прыгает */}
      <View className="w-full justify-center" style={{ height: sizes.headline }}>
        <Title
          size="3xl"
          tone={over ? 'muted' : 'inherit'}
          numberOfLines={1}
          adjustsFontSizeToFit
          className={cn('w-full text-center', !over && 'text-warmup-ink')}
        >
          {over ? 'Разминка окончена' : 'Разминка'}
        </Title>
      </View>
      <View className="items-center justify-center">
        <Ring value={fraction} sweep={sweep} size={sizes.timerRing} stroke={6} bar={colors.warmupInk} />
        <View className="absolute inset-0 items-center justify-center">
          {over ? (
            <Title size="3xl">Вперёд</Title>
          ) : (
            // Подпись под цифрами вне потока, чтобы цифры стояли ровно по центру кольца
            <View>
              <TimeBumps {...bumps} label="+1 мин" className="text-warmup-ink" />
              <Clock fontSize={timerFontSize(time, sizes.countdown, sizes.timerRing * 0.8)}>{time}</Clock>
              <UnderClock>
                <Text size="sm" tone="muted" className="tabular-nums">из {formatSeconds(timer.total)}</Text>
              </UnderClock>
            </View>
          )}
        </View>
      </View>
    </FocusShell>
  );
};
