import { View } from 'react-native';
import { Timer, Utensils } from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';

import {
  clockOf,
  type Fasting,
  fastingNow,
  formatElapsed,
  formatFastDuration,
  protocolLabel,
} from '@sportbot/api/entities/fasting';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { useNow } from '@/shared/lib/hooks/use-now';
import { useFinishFast, useStartFast } from '@/shared/local/entities/fasting';
import { cn } from '@/shared/lib/utils';
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { Icon } from '@/shared/ui/kit/Icon';
import { PRESS } from '@/shared/ui/kit/press';
import { Pressable } from '@/shared/ui/kit/Pressable';
import { Ring } from '@/shared/ui/kit/Ring';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { pressTarget } from '@/shared/ui/kit/to';
import { Text, Title } from '@/shared/ui/kit/Typography';

// На главной минуты, а не секунды: частый тик здесь не нужен
const TICK_MS = 10_000;

// Голодание на главной: что идёт сейчас и одно действие. Подробности и правка времени — на своём экране
export const FastingTile = ({ data }: { data: Fasting }) => {
  const now = useNow(TICK_MS);
  const start = useStartFast();
  const finish = useFinishFast();
  // Кольцо рисуется в SVG — класс цвета туда не доходит
  const fastColor = useCSSVariable('--color-sb-fast');
  const state = fastingNow(data.settings, data.fasts, now);
  const pending = start.isPending || finish.isPending;

  const view =
    state.phase === 'fasting'
      ? {
          ring: state.progress,
          title: `${formatElapsed(state.elapsedMs)} из ${formatFastDuration(state.fast.targetMinutes)}`,
          note: state.reached ? 'Цель взята — можно есть' : `Можно есть в ${clockOf(state.goalAt)}`,
        }
      : state.phase === 'eating'
        ? {
            ring: 1 - state.progress,
            title: `Окно еды до ${clockOf(state.closesAt)}`,
            note: `Осталось ${formatElapsed(state.leftMs)}`,
          }
        : { ring: 0, title: 'Пора начинать', note: `Окно еды закрылось в ${clockOf(state.closedAt)}` };

  return (
    <View
      accessibilityLabel="Интервальное голодание"
      className="bg-sb-sheet rounded-tile mx-gutter flex-row items-center gap-2 p-3 pr-4"
    >
      <Pressable
        accessibilityRole="link"
        onPress={pressTarget({ to: routeHref(ROUTES.FASTING) })}
        className={cn('rounded-inner min-w-0 flex-1 flex-row items-center gap-3', PRESS)}
      >
        <View className="shrink-0 items-center justify-center">
          <Ring value={view.ring} size={58} stroke={5} bar={fastColor === undefined ? undefined : String(fastColor)} />
          <Icon
            as={state.phase === 'fasting' ? Timer : Utensils}
            strokeWidth={2.2}
            className="text-sb-fast absolute size-5"
          />
        </View>
        <View className="min-w-0 flex-1 gap-0.5">
          <Text size="xs" className="text-sb-ink/55">
            Голодание · {protocolLabel(data.settings.fastMinutes)}
          </Text>
          <Title size="md" className="text-sb-ink">
            {view.title}
          </Title>
          <Text size="xs" className="text-sb-ink/55">
            {view.note}
          </Text>
        </View>
      </Pressable>

      {state.phase !== 'fasting' ? (
        <SoftButton variant={state.phase === 'eating' ? 'tonal' : 'fast'} size="sm" disabled={pending} onPress={() => start.mutate(undefined)}>
          {state.phase === 'eating' ? 'Начать раньше' : 'Начать'}
        </SoftButton>
      ) : state.reached ? (
        <SoftButton variant="success" size="sm" disabled={pending} onPress={() => finish.mutate({ id: state.fast.id })}>
          Закончить
        </SoftButton>
      ) : (
        <ConfirmAction
          trigger={<SoftButton variant="tonal" size="sm" disabled={pending} />}
          title="Закончить раньше цели?"
          description={`Прошло ${formatElapsed(state.elapsedMs)} из ${formatFastDuration(state.fast.targetMinutes)}. Запись сохранится, но день в серию не пойдёт.`}
          confirmLabel="Закончить"
          onConfirm={() => finish.mutateAsync({ id: state.fast.id })}
        >
          Закончить
        </ConfirmAction>
      )}
    </View>
  );
};
