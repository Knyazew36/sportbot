import { useState } from 'react';
import { Trash2 } from 'lucide-react-native';

import { type LocalVacuumSession, useDeleteVacuumSession } from '@/shared/local/entities/vacuum';
import { capitalize, formatDate } from '@/shared/lib/format';
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { Text } from '@/shared/ui/kit/Typography';

import { sessionSummary } from './history-text';

const PAGE_SIZE = 20;

// История занятий, свежие первыми. Удаление нужно, чтобы ошибочная запись не шла в зачёт следующего уровня.
// Все занятия уже на телефоне: порции только ради числа строк на экране
export const VacuumHistory = ({ sessions }: { sessions: LocalVacuumSession[] }) => {
  const [shown, setShown] = useState(PAGE_SIZE);
  const remove = useDeleteVacuumSession();

  return (
    <SoftSection title="История" aside={`записей: ${sessions.length}`}>
      <RowGroup>
        {sessions.slice(0, shown).map((session) => {
          const date = capitalize(formatDate(session.date, 'EEEEEE, d MMM'));
          return (
            <Row
              key={session.clientId}
              className="pr-2"
              title={date}
              meta={sessionSummary(session)}
              trail={
                <ConfirmAction
                  title="Удалить занятие?"
                  description="Оно пропадёт из истории и графика и не будет учитываться при подборе уровня."
                  confirmLabel="Удалить"
                  onConfirm={() => remove.mutateAsync(session.clientId)}
                  trigger={
                    <SoftButton variant="tonal" size="icon" icon={Trash2} accessibilityLabel={`Удалить занятие: ${date}`} />
                  }
                >
                  {null}
                </ConfirmAction>
              }
            >
              <Text size="xs" className="text-sb-ink tabular-nums">
                {`${session.holds.join(' · ')} с`}
              </Text>
            </Row>
          );
        })}
      </RowGroup>
      {shown < sessions.length && (
        <SoftButton variant="tonal" onPress={() => setShown(shown + PAGE_SIZE)}>
          Показать ещё
        </SoftButton>
      )}
    </SoftSection>
  );
};
