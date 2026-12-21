import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import { programImportSchema, type ProgramImportValues } from '@sportbot/api/entities/program'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { ButtonLink } from '@/shared/ui/kit/ButtonLink'
import { ErrorText } from '@/shared/ui/kit/ErrorText'
import { Notice } from '@/shared/ui/kit/Notice'
import { ScreenSection } from '@/shared/ui/kit/ScreenSection'
import { Text } from '@/shared/ui/kit/Typography'
import { Button } from '@/shared/ui/shadcn/animate-ui/components/buttons/button'
import { Label } from '@/shared/ui/shadcn/label'
import { Textarea } from '@/shared/ui/shadcn/textarea'

import { usePlanImportFlow } from '../model/use-plan-import-flow'
import { PlanImportDiff } from './PlanImportDiff'

// Импорт плана: вставить ответ нейросети, посмотреть, что изменится, и только потом применить
export const PlanImportSection = () => {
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

  return (
    <ScreenSection className='gap-4'>
      <Text
        size='sm'
        tone='soft'
      >
        Меняется только программа: подходы, повторы, целевые веса, состав и порядок. История тренировок остаётся как
        есть, а прежняя программа сохранится копией.
      </Text>
      <form
        onSubmit={handleSubmit(({ text }) => flow.check(text))}
        className='flex flex-col gap-3'
      >
        <div className='flex flex-col gap-2'>
          <Label htmlFor='plan-import-text'>Ответ нейросети или файл целиком</Label>
          <Textarea
            id='plan-import-text'
            rows={6}
            placeholder='Вставь текст с блоком плана sportbot.plan'
            className='max-h-60 font-mono text-[12px]'
            aria-invalid={!!errors.text}
            {...register('text')}
          />
          <ErrorText errors={errors.text} />
        </div>
        <Button
          type='submit'
          variant={report ? 'outline' : 'default'}
          disabled={flow.checking}
        >
          {flow.checking ? 'Проверяю…' : report ? 'Проверить заново' : 'Показать, что изменится'}
        </Button>
      </form>
      {report && (
        <>
          <PlanImportDiff report={report} />
          {report.hasChanges && !report.errors.length && (
            <Button
              size='lg'
              disabled={flow.applying}
              onClick={() => void flow.apply()?.then(() => reset())}
            >
              {flow.applying ? 'Применяю…' : 'Применить изменения'}
            </Button>
          )}
        </>
      )}
      {done && (
        <Notice
          kicker='Готово'
          title='План обновлён'
          description={`Прежняя версия лежит в твоих программах копией «${done.programName} · до импорта». Не понравилось — сделай её активной.`}
        >
          <div className='grid grid-cols-2 gap-3'>
            <ButtonLink to={buildPath(ROUTES.PROGRAM, { programId: done.programId })}>Открыть программу</ButtonLink>
            <ButtonLink
              variant='outline'
              to={ROUTES.PROGRAMS_MINE}
            >
              Мои программы
            </ButtonLink>
          </div>
        </Notice>
      )}
    </ScreenSection>
  )
}
