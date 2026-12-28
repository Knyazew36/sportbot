import { View } from 'react-native';
import { Timer, Utensils } from 'lucide-react-native';

import {
  clockOf,
  type FastingNow,
  type FastingSettings,
  formatElapsed,
  formatElapsedSeconds,
  formatFastDuration,
  protocolLabel,
} from '@sportbot/api/entities/fasting';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { HeroCard, HeroChip, HeroStat, HeroStats } from '@/shared/ui/kit/HeroCard';
import { HERO_TONE } from '@/shared/ui/kit/hero-tone';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Ring } from '@/shared/ui/kit/Ring';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { Clock, Text, Title } from '@/shared/ui/kit/Typography';

import type { FastingFlow } from '../model/use-fasting-flow';

type RunningState = Extract<FastingNow, { phase: 'fasting' }>;

// Идёт голодание: кольцо хода к цели. Цвет голодания — «идёт по плану», мятный — цель взята
const Running = ({ state, settings, flow }: { state: RunningState } & TimerCardProps) => {
  const { colors } = useTheme();
  const over = state.elapsedMs - state.targetMs;
  const target = formatFastDuration(state.fast.targetMinutes);
  const hero = HERO_TONE[state.reached ? 'work' : 'plan'];
  // Второстепенная кнопка на цветной карточке: берёт цвет текста карточки, а не чернила экрана
  const onCard = { box: hero.fill, text: hero.text };
  // Кольцо рисуется в SVG — класс цвета туда не доходит: чернила карточки передаём значением
  const ink = state.reached ? '#000000' : colors.paper;
  const finish = (
    <KeyButton tone="ink" icon={Utensils} disabled={flow.pending}>
      Закончить
    </KeyButton>
  );

  return (
    <HeroCard tone={state.reached ? 'work' : 'plan'} className={state.reached ? 'mx-3' : 'bg-sb-fast mx-3'}>
      <View className="flex-row items-center justify-between gap-3">
        <HeroChip>Режим {protocolLabel(state.fast.targetMinutes)}</HeroChip>
        {/* Что голодание идёт, видно по таймеру — подписываем только взятую цель */}
        {state.reached ? (
          <Text size="sm" medium>
            Цель взята
          </Text>
        ) : null}
      </View>

      <View className="items-center justify-center self-center">
        <Ring value={state.progress} size={208} stroke={9} bar={ink} track={ink} trackOpacity={0.3} />
        <View
          accessible
          accessibilityRole="timer"
          accessibilityLabel={`Без еды ${formatElapsed(state.elapsedMs)} из ${target}`}
          className="absolute inset-0 items-center justify-center gap-1.5"
        >
          <Text size="xs" className="opacity-70">
            без еды
          </Text>
          {/* Часы и секунды — отдельными Clock: только у него цифры держат ширину и время не дёргается */}
          <View className="flex-row items-baseline">
            <Clock size="3xl">{formatElapsed(state.elapsedMs)}</Clock>
            <Clock size="md" className="opacity-60">
              {formatElapsedSeconds(state.elapsedMs)}
            </Clock>
          </View>
          <Text size="sm" medium>
            из {target}
          </Text>
        </View>
      </View>

      <HeroStats>
        <HeroStat label="Начал" value={clockOf(state.fast.startedAt)} />
        <HeroStat label="Можно есть" value={clockOf(state.goalAt)} />
        <HeroStat label={state.reached ? 'Сверх цели' : 'Осталось'} value={formatElapsed(Math.abs(over))} />
      </HeroStats>

      <Text size="xs" className="text-center opacity-70">
        Расписание не меняется: голодание начинается само в {settings.fastStart}
      </Text>

      {state.reached ? (
        <KeyButton tone="ink" icon={Utensils} disabled={flow.pending} onPress={() => void flow.finishNow()}>
          Закончить
        </KeyButton>
      ) : (
        <ConfirmAction
          trigger={finish}
          title="Закончить раньше цели?"
          description={`Прошло ${formatElapsed(state.elapsedMs)} из ${target}. Запись сохранится, но день в серию не пойдёт.`}
          confirmLabel="Закончить"
          onConfirm={flow.finishNow}
        >
          Закончить
        </ConfirmAction>
      )}
      <View className="flex-row gap-2">
        <SoftButton variant="tonal" tone={onCard} className="flex-1 px-3" onPress={() => flow.openMoment('restart')}>
          Изменить начало
        </SoftButton>
        <SoftButton variant="tonal" tone={onCard} className="flex-1 px-3" onPress={() => flow.openMoment('finish')}>
          Закончил раньше
        </SoftButton>
      </View>
    </HeroCard>
  );
};

type TimerCardProps = {
  settings: FastingSettings;
  flow: FastingFlow;
};

// Карточка таймера — главное на экране: что идёт сейчас и одно действие
export const TimerCard = ({ settings, flow }: TimerCardProps) => {
  const { state } = flow;
  if (state.phase === 'fasting') return <Running state={state} settings={settings} flow={flow} />;

  const eating = state.phase === 'eating';

  return (
    <HeroCard tone="calm" className="mx-3">
      <View className="flex-row items-center justify-between gap-3">
        <HeroChip>Режим {protocolLabel(settings.fastMinutes)}</HeroChip>
        <Text size="sm" className="text-sb-ink/55">
          {eating ? 'Окно еды открыто' : 'Окно еды закрыто'}
        </Text>
      </View>

      <View className="gap-2">
        <Text size="sm" className="text-sb-ink/55">
          {eating ? 'До начала голодания' : `Окно закрылось в ${clockOf(state.closedAt)}`}
        </Text>
        {eating ? (
          <Clock size="4xl" className="self-start">
            {formatElapsed(state.leftMs)}
          </Clock>
        ) : (
          <Title size="2xl" accessibilityRole="header">
            Пора начинать
          </Title>
        )}
        <Text size="sm" className="text-sb-ink/70">
          {eating
            ? `Начнётся само в ${clockOf(state.closesAt)} — ${formatFastDuration(settings.fastMinutes)} без еды. Если начать раньше, расписание не изменится`
            : `Прошло ${formatElapsed(state.sinceMs)}. Если с тех пор не ел — запусти таймер с этого времени`}
        </Text>
      </View>

      {state.phase === 'eating' ? (
        // Начнётся и без нажатия — кнопка только отклоняется от расписания, поэтому тихая
        <SoftButton variant="tonal" disabled={flow.pending} onPress={flow.startNow}>
          Начать раньше
        </SoftButton>
      ) : (
        <>
          <KeyButton tone="fast" icon={Timer} disabled={flow.pending} onPress={flow.startNow}>
            Начать сейчас
          </KeyButton>
          <View className="flex-row gap-2">
            <SoftButton
              variant="tonal"
              className="flex-1 px-3"
              disabled={flow.pending}
              onPress={() => flow.startAt(state.closedAt)}
            >
              Начать с {clockOf(state.closedAt)}
            </SoftButton>
            <SoftButton variant="tonal" className="flex-1 px-3" onPress={() => flow.openMoment('start')}>
              Другое время
            </SoftButton>
          </View>
        </>
      )}
    </HeroCard>
  );
};
