import type { DayToday } from '@sportbot/api/entities/day';
import { useIsGuest } from '@/shared/api';
import { useRescheduleAnswer } from '@/shared/local/entities/day';

import { QuestionTile } from '@/shared/ui/kit/QuestionTile';
import { SoftButton } from '@/shared/ui/kit/SoftButton';

// Перенос после пропуска: напомнить ли завтра
const RescheduleTile = () => {
  const reschedule = useRescheduleAnswer();

  return (
    <QuestionTile
      title="Напомнить завтра?"
      description="Завтра утром бот спросит про тренировку, хоть день и не по расписанию."
      className="mx-gutter"
    >
      <SoftButton variant="primary" disabled={reschedule.isPending} onPress={() => reschedule.mutate(true)}>
        Да, завтра
      </SoftButton>
      <SoftButton disabled={reschedule.isPending} onPress={() => reschedule.mutate(false)}>
        Нет
      </SoftButton>
    </QuestionTile>
  );
};

type DayQuestionsProps = { day: DayToday };

// Вопросы бота над карточкой дня
export const DayQuestions = ({ day }: DayQuestionsProps) => {
  const guest = useIsGuest();
  return (
    <>
      {day.state === 'MISSED' && day.rescheduleOffered && !guest && <RescheduleTile />}
    </>
  );
};
