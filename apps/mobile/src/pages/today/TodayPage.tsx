import { useState } from 'react';
import { router } from 'expo-router';

import { usePickComplex, useToday } from '@/shared/local/entities/day';
import { useFinishQueued } from '@/shared/local/entities/workout';

import { Screen } from '@/shared/ui/kit/Screen';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';

import { SessionExpiredBanner } from '@/widgets/session-expired/SessionExpiredBanner';
import { UpdateBanner } from '@/widgets/update-gate/UpdateBanner';

import { ContextTiles } from './components/ContextTiles';
import { DayCard } from './components/day-card/DayCard';
import { DayQuestions } from './components/DayQuestions';
import { DoneActions } from './components/DoneActions';
import { DoneResults } from './components/DoneResults';
import { ExerciseRail } from './components/ExerciseRail';
import { FastingBlock } from './components/FastingBlock';
import { NextUpTile } from './components/NextUpTile';
import { OtherComplexSheet } from './components/OtherComplexSheet';
import { PlanChange } from './components/PlanChange';
import { TodaySkeleton } from './components/TodaySkeleton';
import { TodayTop } from './components/TodayTop';
import { VacuumBlock } from './components/VacuumBlock';
import { workoutHref } from './model/cta';
import { useTrainingDay } from './model/use-training-day';

// Главный экран (frontend-tz, 7) — порт pages/today: день и неделя, карточка состояния с главным действием,
// дальше — подсказки. Баннера «бот не может писать» нет: в приложении напоминания приходят push-уведомлениями
const TodayPage = () => {
  const today = useToday();
  const pick = usePickComplex();
  // Три пропуска подряд — ответ на «не буду» один раз предлагает паузу
  const [suggestPause, setSuggestPause] = useState(false);
  // Внеплановая тренировка в день отдыха или пропуска — какую именно, спрашиваем
  const [pickOpen, setPickOpen] = useState(false);
  const training = useTrainingDay(setSuggestPause);

  // Завершение ждёт сети: сервер ещё говорит «идёт», но продолжать уже нечего
  const finishQueued = useFinishQueued(today.data?.workout?.id);

  return (
    <Screen refreshable className="gap-6 pt-4">
      <SessionExpiredBanner />
      <UpdateBanner />
      <SoftQueryState query={today} loading={<TodaySkeleton />}>
        {(day) => {
          const complex = day.state === 'TRAINING' ? day.complex : null;
          const empty = day.state === 'NO_PROGRAM' || (day.state === 'TRAINING' && !day.complex);

          return (
            <>
              {!empty && <TodayTop day={day} finishQueued={finishQueued} />}
              <DayQuestions day={day} />
              <DayCard
                day={day}
                finishQueued={finishQueued}
                suggestPause={suggestPause}
                onOpenOther={training.openOther}
                onOpenPick={() => setPickOpen(true)}
              />
              {/* Без программы главная занята первым шагом — побочное не показываем */}
              {!empty && <FastingBlock />}
              {!empty && <VacuumBlock />}
              {complex && <ExerciseRail complex={complex} />}
              {day.state === 'DONE' && day.workout && <DoneResults workoutId={day.workout.id} />}
              {(day.state === 'DONE' || day.state === 'MISSED' || (day.state === 'PAUSE' && !day.pause?.expired)) && (
                <NextUpTile day={day} />
              )}
              {(complex || day.state === 'DONE' || day.state === 'REST') && <ContextTiles />}
              {day.state === 'DONE' && <DoneActions day={day} />}
              {complex && (
                <>
                  <PlanChange
                    canPick={day.complexes.length >= 2}
                    onOpenOther={training.openOther}
                    onSkip={training.skip}
                  />
                  <OtherComplexSheet
                    open={training.otherOpen}
                    onOpenChange={training.setOtherOpen}
                    programName={day.programName}
                    complexes={day.complexes}
                    currentId={complex.id}
                    onPick={pick.mutate}
                  />
                </>
              )}
            </>
          );
        }}
      </SoftQueryState>
      {today.data && (
        <OtherComplexSheet
          open={pickOpen}
          onOpenChange={setPickOpen}
          programName={today.data.programName}
          complexes={today.data.complexes}
          currentId={-1}
          onPick={(id) => router.push(workoutHref(id))}
        />
      )}
    </Screen>
  );
};

export default TodayPage;
