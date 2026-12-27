import { zodResolver } from '@hookform/resolvers/zod'
import { CheckIcon, SearchCheckIcon } from 'lucide-react'
import { useForm } from 'react-hook-form'

import { programImportSchema, type ProgramImportValues } from '@sportbot/api/entities/program'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { SoftButton, SoftLink } from '@/shared/ui/kit/SoftButton'
import { SoftFieldBox, SoftTextarea } from '@/shared/ui/kit/SoftField'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text, Title } from '@/shared/ui/kit/Typography'

import { usePlanImportFlow } from '../model/use-plan-import-flow'
import { PlanImportDiff } from './PlanImportDiff'

// Импорт плана: вставить ответ нейросети, посмотреть, что изменится, и только потом применить
export const PlanImportSection = ({ title }: { title?: string }) => {
  const flow = usePlanImportFlow()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProgramImportValues>({
    resolver: zodResolver(programImportSchema),
    defaultValues: { text: '' },
  })
  const { report, done } = flow
  const checkLabel = flow.checking ? 'Проверяю…' : report ? 'Проверить заново' : 'Показать, что изменится'

  return (
    <SoftSection
      title={title}
      note='Меняется только программа: подходы, повторы, целевые веса, состав и порядок. История тренировок остаётся как есть, а прежняя программа сохранится копией.'
    >
      <form
        onSubmit={handleSubmit(({ text }) => flow.check(text))}
        className='flex flex-col gap-3'
      >
        <SoftFieldBox
          label='Ответ нейросети или файл целиком'
          error={errors.text?.message}
        >
          <SoftTextarea
            rows={6}
            placeholder='Вставь текст с блоком плана sportbot.plan'
            className='[&_textarea]:max-h-60 [&_textarea]:font-mono [&_textarea]:text-[13px]'
            {...register('text')}
          />
        </SoftFieldBox>
        {report ? (
          <SoftButton
            type='submit'
            variant='tonal'
            disabled={flow.checking}
          >
            {checkLabel}
          </SoftButton>
        ) : (
          <KeyButton
            type='submit'
            icon={SearchCheckIcon}
            disabled={flow.checking}
          >
            {checkLabel}
          </KeyButton>
        )}
      </form>
      {report && (
        <>
          <PlanImportDiff report={report} />
          {report.hasChanges && !report.errors.length && (
            <KeyButton
              icon={CheckIcon}
              disabled={flow.applying}
              onClick={() => void flow.apply()?.then(() => reset())}
            >
              {flow.applying ? 'Применяю…' : 'Применить изменения'}
            </KeyButton>
          )}
        </>
      )}
      {done && (
        <Tile
          tone='accent'
          className='flex flex-col gap-3'
        >
          <Title
            as='h3'
            size='lg'
          >
            План обновлён
          </Title>
          <Text size='sm'>
            Прежняя версия лежит в твоих программах копией «{done.programName} · до импорта». Не понравилось — сделай её
            активной.
          </Text>
          <SoftLink
            variant='primary'
            to={buildPath(ROUTES.PROGRAM, { programId: done.programId })}
          >
            Открыть программу
          </SoftLink>
          <SoftLink
            variant='tonal'
            to={ROUTES.PROGRAMS_MINE}
          >
            Мои программы
          </SoftLink>
        </Tile>
      )}
    </SoftSection>
  )
}
