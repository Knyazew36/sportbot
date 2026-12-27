import { useState } from 'react'

import { addedText, type Program, queueIndexOf } from '@sportbot/api/entities/program'
import { toAssetUrl } from '@/shared/api'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { EXERCISE_FORMS, WORKOUT_FORMS } from '@/shared/lib/plural-forms'
import { PersonAvatar } from '@/shared/ui/kit/PersonAvatar'
import { ScreenTitle } from '@/shared/ui/kit/ScreenTitle'
import { SoftLink } from '@/shared/ui/kit/SoftButton'
import { StatTiles } from '@/shared/ui/kit/StatTiles'
import { Text } from '@/shared/ui/kit/Typography'
import { CopyComplexButton } from '@/features/copy-complex/CopyComplexButton'
import { ComplexQueue } from '@/widgets/complex-queue/ComplexQueue'
import { ExerciseSheet } from '@/widgets/exercise-sheet/ExerciseSheet'
import { ComplexSection } from '@/widgets/program-preview/ComplexSection'
import { pluralize } from '@front-cmdt/utils/pluralize'

type ProgramDetailsProps = {
  program: Program
  /** Программа открыта по ссылке «Поделиться»: токен нужен, чтобы скопировать из неё тренировку */
  shareToken?: string
}

// Чужая программа целиком, прежде чем взять себе: из каталога и по ссылке «Поделиться» (frontend-tz, 10.2).
// Тренировку из очереди можно скопировать к себе по одной — в шторке плитки
export const ProgramDetails = ({ program, shareToken }: ProgramDetailsProps) => {
  // Упражнение, открытое в шторке: состав видно, не уходя со страницы программы
  const [opened, setOpened] = useState<{ id: number; name: string } | null>(null)
  const exercises = program.complexes.reduce((sum, c) => sum + c.exercises.length, 0)

  return (
    <>
      <ScreenTitle
        title={program.name}
        description={
          <div className='flex flex-col gap-3'>
            {program.author && (
              <div className='flex min-w-0 items-center gap-2'>
                <PersonAvatar
                  name={program.author.name}
                  src={toAssetUrl(program.author.avatarUrl)}
                  size='sm'
                />
                <Text
                  as='span'
                  size='sm'
                  className='min-w-0 wrap-break-word'
                >
                  {program.mine ? 'Твоя программа' : program.author.name}
                </Text>
              </div>
            )}
            {program.description && <Text className='wrap-break-word'>{program.description}</Text>}
            <Text
              size='xs'
              className='text-sb-ink/55'
            >
              {addedText(program.addedCount)}
            </Text>
          </div>
        }
      />

      <StatTiles
        className='px-gutter'
        items={[
          { label: pluralize(program.complexes.length, WORKOUT_FORMS, { withCount: false }), value: program.complexes.length },
          { label: pluralize(exercises, EXERCISE_FORMS, { withCount: false }), value: exercises },
        ]}
      />

      <ComplexQueue
        complexes={program.complexes}
        activeId={program.complexes[0]?.id}
        aside='по кругу, с первого'
        action={(c, close) => (
          <CopyComplexButton
            complexId={c.id}
            shareToken={shareToken}
            onDone={close}
          />
        )}
      />

      <div className='px-gutter flex flex-col gap-6'>
        {program.complexes.map(c => (
          <ComplexSection
            key={c.id}
            complex={c}
            index={queueIndexOf(program.complexes, c.id)}
            numbered
            onSelect={setOpened}
          />
        ))}
      </div>

      <Text
        size='xs'
        className='text-sb-ink/55 px-inset'
      >
        После «Взять» копия становится твоей программой, её можно править. Нужна одна тренировка — открой её в очереди и
        скопируй в любую свою программу.
      </Text>

      <ExerciseSheet
        exercise={opened}
        onOpenChange={open => !open && setOpened(null)}
        action={
          opened && (
            <SoftLink
              to={buildPath(ROUTES.EXERCISE, { exerciseId: opened.id })}
              size='lg'
              className='w-full'
            >
              Подробнее в справочнике
            </SoftLink>
          )
        }
      />
    </>
  )
}
