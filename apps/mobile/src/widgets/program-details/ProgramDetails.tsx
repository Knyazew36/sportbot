import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { pluralize } from '@front-cmdt/utils/pluralize';

import { addedText, type Program } from '@sportbot/api/entities/program';

import { BlockUserButton } from '@/features/block-user/BlockUserButton';
import { CopyComplexButton } from '@/features/copy-complex/CopyComplexButton';
import { ReportButton } from '@/features/report-content/ReportButton';
import { toAssetUrl } from '@/shared/api';
import { routeHref, ROUTES } from '@/shared/config/routes';
import { EXERCISE_FORMS, WORKOUT_FORMS } from '@/shared/lib/plural-forms';
import { PersonAvatar } from '@/shared/ui/kit/PersonAvatar';
import { ScreenTitle } from '@/shared/ui/kit/ScreenTitle';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { StatTiles } from '@/shared/ui/kit/StatTiles';
import { Text } from '@/shared/ui/kit/Typography';
import { ComplexQueue } from '@/widgets/complex-queue/ComplexQueue';
import { ExerciseSheet } from '@/widgets/exercise-sheet/ExerciseSheet';
import { ComplexSection } from '@/widgets/program-preview/ComplexSection';

type ProgramDetailsProps = {
  program: Program;
  /** Программа открыта по ссылке «Поделиться»: токен нужен, чтобы скопировать из неё тренировку */
  shareToken?: string;
};

// Чужая программа целиком, прежде чем взять себе — порт widgets/program-details/ProgramDetails.tsx:
// из каталога и по ссылке «Поделиться». Тренировку из очереди можно скопировать к себе по одной — в шторке плитки
export const ProgramDetails = ({ program, shareToken }: ProgramDetailsProps) => {
  // Упражнение, открытое в шторке: состав видно, не уходя с экрана программы
  const [opened, setOpened] = useState<{ id: number; name: string } | null>(null);
  const exercises = program.complexes.reduce((sum, c) => sum + c.exercises.length, 0);

  return (
    <>
      <ScreenTitle
        title={program.name}
        description={
          <View className="gap-3">
            {program.author && (
              <View className="flex-row items-center gap-2">
                <PersonAvatar name={program.author.name} src={toAssetUrl(program.author.avatarUrl)} size="sm" />
                <Text size="sm" className="min-w-0 shrink">
                  {program.mine ? 'Твоя программа' : program.author.name}
                </Text>
              </View>
            )}
            {program.description ? <Text className="text-sb-ink/70">{program.description}</Text> : null}
            <Text size="xs" className="text-sb-ink/55">
              {addedText(program.addedCount)}
            </Text>
          </View>
        }
      />

      <StatTiles
        className="px-gutter"
        items={[
          {
            label: pluralize(program.complexes.length, WORKOUT_FORMS, { withCount: false }),
            value: program.complexes.length,
          },
          { label: pluralize(exercises, EXERCISE_FORMS, { withCount: false }), value: exercises },
        ]}
      />

      <ComplexQueue
        complexes={program.complexes}
        activeId={program.complexes[0]?.id}
        aside="по кругу, с первого"
        action={(c, close) => <CopyComplexButton complexId={c.id} shareToken={shareToken} onDone={close} />}
      />

      <View className="px-gutter gap-6">
        {program.complexes.map((c, i) => (
          <ComplexSection key={c.id} complex={c} index={i} numbered onSelect={setOpened} />
        ))}
      </View>

      <Text size="xs" className="px-inset text-sb-ink/55">
        После «Взять» копия становится твоей программой, её можно править. Нужна одна тренировка — открой её в очереди и
        скопируй в любую свою программу.
      </Text>

      {program.author && !program.mine ? (
        <View className="px-gutter gap-3">
          <ReportButton subject={`Программа #${program.id} «${program.name}», автор #${program.author.id}`} />
          <BlockUserButton
            userId={program.author.id}
            name={program.author.name}
            onDone={() => router.dismissTo(ROUTES.PROGRAMS)}
          />
        </View>
      ) : null}

      <ExerciseSheet
        exercise={opened}
        onOpenChange={(open) => !open && setOpened(null)}
        action={
          opened ? (
            <SoftButton
              size="lg"
              // Шторка рисуется поверх стека — закрываем её до перехода
              onPress={() => {
                setOpened(null);
                router.push(routeHref(ROUTES.EXERCISE, { exerciseId: opened.id }));
              }}
            >
              Подробнее в справочнике
            </SoftButton>
          ) : undefined
        }
      />
    </>
  );
};
