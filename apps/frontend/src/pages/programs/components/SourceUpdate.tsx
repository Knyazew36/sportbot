import { RefreshCwIcon } from 'lucide-react'

import { type ProgramListItem, useDismissProgramUpdate, useResyncProgram } from '@sportbot/api/entities/program'
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction'
import { QuestionTile } from '@/shared/ui/kit/QuestionTile'
import { SoftButton } from '@/shared/ui/kit/SoftButton'

// Друг или каталог поменяли исходную программу: обновление перезапишет свои правки, история останется
// (frontend-tz, 10.4). «Не сейчас» прячет плитку до следующей правки источника
export const SourceUpdate = ({ program }: { program: ProgramListItem }) => {
  const resync = useResyncProgram()
  const dismiss = useDismissProgramUpdate()

  return (
    <QuestionTile
      className='mx-gutter'
      title={program.fromTemplate ? 'Шаблон обновился' : `${program.fromFriend} обновил программу`}
      description={
        program.fromTemplate
          ? `«${program.name}» в каталоге изменилась. Можно забрать новую версию себе.`
          : `«${program.name}» у друга изменилась. Можно забрать новую версию себе.`
      }
    >
      <ConfirmAction
        trigger={
          <SoftButton
            variant='primary'
            size='sm'
          />
        }
        title='Обновить у себя?'
        description='Твои правки в этой программе заменятся новой версией. История тренировок и весов сохранится.'
        confirmLabel='Обновить'
        confirmVariant='default'
        onConfirm={() => resync.mutateAsync(program.id)}
      >
        <RefreshCwIcon aria-hidden />
        Обновить у себя
      </ConfirmAction>
      <SoftButton
        size='sm'
        disabled={dismiss.isPending}
        onClick={() => dismiss.mutate(program.id)}
      >
        Не сейчас
      </SoftButton>
    </QuestionTile>
  )
}
