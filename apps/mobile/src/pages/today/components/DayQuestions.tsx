import type { DayToday } from '@sportbot/api/entities/day';
import { useIsGuest } from '@/shared/api';
import { useEveningAnswer, useRescheduleAnswer } from '@/shared/local/entities/day';

import { QuestionTile } from '@/shared/ui/kit/QuestionTile';
import { SoftButton } from '@/shared/ui/kit/SoftButton';

// Вечерний вопрос бота, на который можно ответить и здесь: ответ в приложении бот больше не спрашивает
const EveningTile = ({ onMissed }: { onMissed: (suggestPause: boolean) => void }) => {
  const answer = useEveningAnswer();

  return (
    <QuestionTile title="Потренировался сегодня?" className="mx-gutter">
      <SoftButton variant="primary" disabled={answer.isPending} onPress={() => answer.mutate(true)}>
        Да
      </SoftButton>
      <SoftButton
        disabled={answer.isPending}
        onPress={() => answer.mutate(false, { onSuccess: (result) => onMissed(result.suggestPause) })}
      >
        Нет
      </SoftButton>
    </QuestionTile>
  );
};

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

type DayQuestionsProps = { day: DayToday; onMissed: (suggestPause: boolean) => void };

// Вопросы бота над карточкой дня
export const DayQuestions = ({ day, onMissed }: DayQuestionsProps) => {
  const guest = useIsGuest();
  return (
    <>
      {day.state === 'TRAINING' && day.complex && day.eveningAsked && <EveningTile onMissed={onMissed} />}
      {day.state === 'MISSED' && day.rescheduleOffered && !guest && <RescheduleTile />}
    </>
  );
};
