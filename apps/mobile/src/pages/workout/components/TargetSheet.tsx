import { View } from 'react-native';

import { lastSetText, lastText, type WorkoutItem } from '@sportbot/api/entities/workout';
import { RESERVE_LABEL } from '@sportbot/api/lib/reserve';
import { type SetTarget, TARGET_ABOUT } from '@sportbot/api/lib/strength';
import { formatDate } from '@/shared/lib/format';
import { FactList, FactRow } from '@/shared/ui/kit/FactRow';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { Text } from '@/shared/ui/kit/Typography';
import { Num } from '@/widgets/workout/Num';

type TargetSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: WorkoutItem;
  target: SetTarget;
};

// «Почему такая цель»: из чего она посчитана. Цель — совет, и человек должен видеть, на чём он стоит
export const TargetSheet = ({ open, onOpenChange, item, target }: TargetSheetProps) => {
  const last = lastText(item.last, item.measure, item.weightMode);
  // Цель подхода считается и от сделанного сегодня — показываем и это
  const today = lastText({ sets: item.sets }, item.measure, item.weightMode);
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Почему такая цель" kicker="совет, не требование">
      <View className="gap-5 pb-5">
        <Num size="2xl" tone="primary" fit>
          {lastSetText(target, item.measure, item.weightMode)}
        </Num>
        {target.kind !== 'plan' && item.last && last ? (
          <FactList>
            <FactRow label={`Прошлый раз, ${formatDate(item.last.date, 'd MMMM')}`} value={last} />
            {today ? <FactRow label="Сегодня" value={today} /> : null}
            <FactRow label="План" value={`${item.repsMin}–${item.repsMax} повторов`} />
            <FactRow label="Мог ещё" value={item.last.reserve ? RESERVE_LABEL[item.last.reserve] : 'не отвечал'} />
          </FactList>
        ) : null}
        <Text size="sm">{TARGET_ABOUT[target.kind]}</Text>
        <Text size="xs" tone="muted">
          Записывай столько, сколько сделал на деле: следующая цель посчитается от факта.
          {target.kind !== 'plan' && !item.last?.reserve
            ? ' Ответишь на последнем подходе, сколько ещё мог сделать, — цель станет точнее.'
            : ''}
        </Text>
      </View>
    </Sheet>
  );
};
