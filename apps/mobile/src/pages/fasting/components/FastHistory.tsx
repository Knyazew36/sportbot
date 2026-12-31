import { useState } from 'react';

import { type Fast, fastMinutesOf, formatFastDuration } from '@sportbot/api/entities/fasting';

import { capitalize, formatDate } from '@/shared/lib/format';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { SoftSwitch } from '@/shared/ui/kit/SoftSwitch';
import { Text } from '@/shared/ui/kit/Typography';

import type { FastingFlow } from '../model/use-fasting-flow';

const PAGE = 5;

type FastHistoryProps = {
  fasts: Fast[];
  flow: FastingFlow;
};

// Законченные отрезки, от новых к старым. Время не правится — оно всегда по расписанию;
// свитч решает только, идёт ли отрезок в серию
export const FastHistory = ({ fasts, flow }: FastHistoryProps) => {
  const [shown, setShown] = useState(PAGE);
  const finished = fasts.filter((f) => f.endedAt);

  return (
    <SoftSection title="История" aside={finished.length ? `записей: ${finished.length}` : undefined}>
      {finished.length ? (
        <RowGroup>
          {finished.slice(0, shown).map((fast) => {
            const minutes = fastMinutesOf(fast);
            const duration = `${formatFastDuration(minutes)} без еды`;
            const title = capitalize(formatDate(fast.endedAt, 'EEEEEE, d MMM'));
            // Запись прежней версии, закрытая раньше цели: в зачёт она не шла и не пойдёт
            if (minutes < fast.targetMinutes)
              return (
                <Row
                  key={fast.id}
                  title={title}
                  meta={duration}
                  trail={`из ${formatFastDuration(fast.targetMinutes)}`}
                />
              );
            const toggle = () => flow.setSkipped(fast, !fast.skipped);
            return (
              <Row
                key={fast.id}
                title={title}
                meta={`${duration} · ${fast.skipped ? 'не в зачёте' : 'в зачёте'}`}
                disabled={flow.pending}
                onPress={toggle}
                trail={
                  <SoftSwitch
                    accessibilityLabel="В зачёте"
                    checked={!fast.skipped}
                    // Цвет голодания вместо общего синего
                    className={fast.skipped ? undefined : 'bg-sb-fast'}
                    disabled={flow.pending}
                    onCheckedChange={toggle}
                    className={fast.skipped ? undefined : 'bg-sb-fast'}
                  />
                }
              />
            );
          })}
        </RowGroup>
      ) : (
        <Text size="sm" className="text-sb-ink/55 px-2">
          Здесь появятся законченные отрезки. Каждый идёт в серию сам — выключи его, если сорвался или не голодал.
        </Text>
      )}
      {finished.length > shown ? (
        <SoftButton variant="tonal" onPress={() => setShown(shown + PAGE)}>
          Показать ещё
        </SoftButton>
      ) : null}
    </SoftSection>
  );
};
