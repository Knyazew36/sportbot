import { View } from 'react-native';

import {
  clockOf,
  eatingStart,
  type Fast,
  type FastingNow,
  type FastingSettings,
  formatElapsed,
  formatElapsedSeconds,
  formatFastDuration,
  isFastCompleted,
  protocolLabel,
} from '@sportbot/api/entities/fasting';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { HeroCard, HeroChip, HeroStat, HeroStats } from '@/shared/ui/kit/HeroCard';
import { HERO_TONE } from '@/shared/ui/kit/hero-tone';
import { Ring } from '@/shared/ui/kit/Ring';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { Clock, Text } from '@/shared/ui/kit/Typography';

import type { FastingFlow } from '../model/use-fasting-flow';

type CountRowProps = {
  fast: Fast;
  /** Что сказать, пока отрезок в зачёте */
  counted: string;
  flow: FastingFlow;
  /** Кнопка на цветной карточке берёт цвет текста карточки, а не чернила экрана */
  tone?: { box: string; text: string };
};

// Зачёт отрезка: он идёт в серию сам, единственное действие — попросить его не считать
const CountRow = ({ fast, counted, flow, tone }: CountRowProps) => (
  <View className="flex-row items-center justify-between gap-3">
    <Text size="sm" className="flex-1 opacity-80">
      {fast.skipped ? 'Этот отрезок не в зачёте' : counted}
    </Text>
    <SoftButton
      variant="tonal"
      size="sm"
      tone={tone}
      disabled={flow.pending}
      onPress={() => flow.setSkipped(fast, !fast.skipped)}
    >
      {fast.skipped ? 'Вернуть' : 'Не считать'}
    </SoftButton>
  </View>
);

type PhaseProps<P extends FastingNow['phase']> = {
  state: Extract<FastingNow, { phase: P }>;
  settings: FastingSettings;
  flow: FastingFlow;
};

// Есть нельзя: кольцо хода отрезка и сколько осталось до еды
const Fasting = ({ state, settings, flow }: PhaseProps<'fasting'>) => {
  const { colors } = useTheme();
  const hero = HERO_TONE.plan;
  const until = clockOf(state.goalAt);
  // Кольцо рисуется в SVG — класс цвета туда не доходит: чернила карточки передаём значением
  const ink = colors.paper;

  return (
    <HeroCard tone="plan" className="bg-sb-fast mx-3">
      <View className="flex-row items-center justify-between gap-3">
        <HeroChip>Режим {protocolLabel(settings.fastMinutes)}</HeroChip>
        <Text size="sm" medium>
          Есть нельзя
        </Text>
      </View>

      <View className="items-center justify-center self-center">
        <Ring value={state.progress} size={208} stroke={9} bar={ink} track={ink} trackOpacity={0.3} />
        <View
          accessible
          accessibilityRole="timer"
          accessibilityLabel={`Не ешь до ${until}, осталось ${formatElapsed(state.leftMs)}`}
          className="absolute inset-0 items-center justify-center gap-1.5"
        >
          <Text size="xs" className="opacity-70">
            не ешь ещё
          </Text>
          {/* Часы и секунды — отдельными Clock: только у него цифры держат ширину и время не дёргается */}
          <View className="flex-row items-baseline">
            <Clock size="3xl">{formatElapsed(state.leftMs)}</Clock>
            <Clock size="md" className="opacity-60">
              {formatElapsedSeconds(state.leftMs)}
            </Clock>
          </View>
          <Text size="sm" medium>
            до {until}
          </Text>
        </View>
      </View>

      <HeroStats>
        <HeroStat label="Начало" value={clockOf(state.startedAt)} />
        <HeroStat label="Можно есть" value={until} />
        <HeroStat label="Прошло" value={formatElapsed(state.elapsedMs)} />
      </HeroStats>

      {state.fast ? (
        <CountRow
          fast={state.fast}
          counted={`Засчитается сам в ${until}`}
          flow={flow}
          tone={{ box: hero.fill, text: hero.text }}
        />
      ) : null}
    </HeroCard>
  );
};

// Окно еды: сколько ещё можно есть и что дальше
const Eating = ({ state, settings, flow }: PhaseProps<'eating'>) => {
  const { fast } = state;
  const until = clockOf(state.closesAt);

  return (
    <HeroCard tone="calm" className="mx-3">
      <View className="flex-row items-center justify-between gap-3">
        <HeroChip>Режим {protocolLabel(settings.fastMinutes)}</HeroChip>
        <Text size="sm" className="text-sb-ink/55">
          Окно еды
        </Text>
      </View>

      <View className="gap-2">
        <Text size="sm" className="text-sb-ink/55">
          Можно есть ещё
        </Text>
        <View
          accessible
          accessibilityRole="timer"
          accessibilityLabel={`Можно есть до ${until}, осталось ${formatElapsed(state.leftMs)}`}
        >
          <Clock size="4xl" className="self-start">
            {formatElapsed(state.leftMs)}
          </Clock>
        </View>
        <Text size="sm" className="text-sb-ink/70">
          Окно с {eatingStart(settings.fastStart, settings.fastMinutes)} до {until}. Потом{' '}
          {formatFastDuration(settings.fastMinutes)} без еды
        </Text>
      </View>

      {/* Запись прежней версии могли закрыть раньше цели — про зачёт у неё спрашивать нечего */}
      {fast && (fast.skipped || isFastCompleted(fast)) ? (
        <CountRow fast={fast} counted="Прошлый отрезок засчитан" flow={flow} />
      ) : null}
    </HeroCard>
  );
};

type TimerCardProps = {
  settings: FastingSettings;
  flow: FastingFlow;
};

// Главное на экране: можно ли сейчас есть и сколько осталось. Запускать и останавливать нечего —
// расписание идёт само
export const TimerCard = ({ settings, flow }: TimerCardProps) =>
  flow.state.phase === 'fasting' ? (
    <Fasting state={flow.state} settings={settings} flow={flow} />
  ) : (
    <Eating state={flow.state} settings={settings} flow={flow} />
  );
