import { PlusIcon, RepeatIcon } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'

import { useState } from 'react'

import { useAnalogs, useCurrentWorkout, useReplaceItem } from '@sportbot/api/entities/workout'
import { ROUTES } from '@/shared/config/paths'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Rise } from '@/shared/ui/kit/Reveal'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { Screen } from '@/shared/ui/kit/Screen'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'
import { Text } from '@/shared/ui/kit/Typography'
import { ExerciseCreateSheet } from '@/widgets/catalog/ExerciseCreateSheet'
import { ExerciseSheet } from '@/widgets/exercise-sheet/ExerciseSheet'

import { AnalogList } from './components/AnalogList'
import { OtherExercises } from './components/OtherExercises'
import { type ReplaceChoice, ReplaceChoiceSheet } from './components/ReplaceChoiceSheet'

// Замена упражнения (business-tz, 7.4): сначала аналоги с теми же основными мышцами, без зон с ограничением,
// потом любое другое упражнение через поиск, затем «только сегодня» или «в комплексе». История весов у аналога своя
const ReplaceExercisePage = () => {
  const itemId = Number(useParams().itemId)
  const navigate = useNavigate()
  const current = useCurrentWorkout()
  const analogs = useAnalogs(itemId)
  const replace = useReplaceItem()
  // draft — своё упражнение, которое только что ушло на модерацию из шторки создания
  const [choice, setChoice] = useState<ReplaceChoice | null>(null)
  // Тап по строке — посмотреть упражнение; кнопка справа — сразу к выбору замены
  const [preview, setPreview] = useState<ReplaceChoice | null>(null)
  // Своё упражнение создаётся шторкой прямо здесь и сразу открывает выбор замены
  const [createOpen, setCreateOpen] = useState(false)

  const workout = current.data?.workout
  const item = workout?.exercises.find(e => e.id === itemId)

  const apply = (inComplex: boolean) =>
    choice &&
    replace
      .mutateAsync({ itemId, exerciseId: choice.id, inComplex })
      .then(() => navigate(ROUTES.WORKOUT, { replace: true }))

  return (
    <Screen
      header={
        <SoftTopBar
          sticky
          backTo={ROUTES.WORKOUT}
          title='Замена'
          subtitle={item?.name}
        />
      }
      className='gap-6 pt-4'
    >
      <Rise className='px-inset'>
        <Text
          size='md'
          className='font-medium'
        >
          Те же мышцы{item?.limitedZones.length ? ', без зон с ограничением' : ''}
        </Text>
        <Text
          size='sm'
          tone='muted'
          className='mt-1'
        >
          Подходы этого упражнения на сегодня удалятся: у аналога своя история весов.
        </Text>
      </Rise>

      <SoftSection
        title='Аналоги'
        aside={analogs.data ? `${analogs.data.length}` : undefined}
      >
        <QueryScreen
          query={analogs}
          className=''
          isEmpty={list => list.length === 0}
          empty={{
            title: 'Подходящих аналогов нет',
            description: 'Все упражнения на эти мышцы уже в тренировке или нагружают сустав с ограничением.',
            action: (
              <SoftButton
                variant='tonal'
                onClick={() => setCreateOpen(true)}
              >
                <PlusIcon aria-hidden />
                Создать своё упражнение
              </SoftButton>
            ),
          }}
        >
          {list => (
            <AnalogList
              list={list}
              onPreview={setPreview}
              onChoose={setChoice}
            />
          )}
        </QueryScreen>
        {!!analogs.data?.length && (
          <SoftButton
            variant='tonal'
            size='lg'
            className='w-full'
            onClick={() => setCreateOpen(true)}
          >
            <PlusIcon aria-hidden />
            Нет нужного — создать своё
          </SoftButton>
        )}
      </SoftSection>

      <SoftSection title='Другое упражнение'>
        <OtherExercises
          presentIds={workout?.exercises.map(e => e.exerciseId) ?? []}
          onPreview={setPreview}
          onChoose={setChoice}
        />
      </SoftSection>

      <ExerciseSheet
        exercise={preview}
        onOpenChange={open => !open && setPreview(null)}
        action={
          <KeyButton flat
            tone='blue'
            icon={RepeatIcon}
            onClick={() => {
              setChoice(preview)
              setPreview(null)
            }}
          >
            Заменить на это
          </KeyButton>
        }
      />

      <ReplaceChoiceSheet
        choice={choice}
        onClose={() => setChoice(null)}
        itemName={item?.name}
        complexName={workout?.complexName}
        canReplaceInComplex={!!workout?.complexId}
        pending={replace.isPending}
        onApply={inComplex => void apply(inComplex)}
      />

      <ExerciseCreateSheet
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={setChoice}
      />
    </Screen>
  )
}

export default ReplaceExercisePage
