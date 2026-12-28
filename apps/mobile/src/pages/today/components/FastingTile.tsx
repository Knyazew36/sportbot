import { View } from 'react-native';
import { Timer, Utensils } from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';

import {
  clockOf,
  type Fasting,
  fastingNow,
  formatElapsed,
  protocolLabel,
} from '@sportbot/api/entities/fasting';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { useNow } from '@/shared/lib/hooks/use-now';
import { cn } from '@/shared/lib/utils';
import { Icon } from '@/shared/ui/kit/Icon';
import { PRESS } from '@/shared/ui/kit/press';
import { Pressable } from '@/shared/ui/kit/Pressable';
import { Ring } from '@/shared/ui/kit/Ring';
import { pressTarget } from '@/shared/ui/kit/to';
import { Text, Title } from '@/shared/ui/kit/Typography';

// На главной минуты, а не секунды: частый тик здесь не нужен
const TICK_MS = 10_000;

// Голодание на главной: можно ли сейчас есть и сколько осталось. Действий нет — расписание идёт само,
// «не считать» и история живут на своём экране
export const FastingTile = ({ data }: { data: Fasting }) => {
  const now = useNow(TICK_MS);
  // Кольцо рисуется в SVG — класс цвета туда не доходит
  const fastColor = useCSSVariable('--color-sb-fast');
  const state = fastingNow(data.settings, data.fasts, now);
  const left = `Осталось ${formatElapsed(state.leftMs)}`;

  const view =
    state.phase === 'fasting'
      ? {
          ring: state.progress,
          title: `Не ешь до ${clockOf(state.goalAt)}`,
          note: state.fast?.skipped ? `${left} · не в зачёте` : left,
        }
      : { ring: 1 - state.progress, title: `Можно есть до ${clockOf(state.closesAt)}`, note: left };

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

    </View>
  );
};
