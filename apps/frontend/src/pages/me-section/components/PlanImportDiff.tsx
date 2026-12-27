import type { ProgramImportReport } from '@sportbot/api/entities/program'
import { cn } from '@/shared/lib/utils'
import { Eyebrow, Poster, Text, Title } from '@/shared/ui/kit/Typography'

import { COMPLEX_STATUS_LABEL, EXERCISE_STATUS_LABEL, summaryText } from '../lib/import-labels'

const Lines = ({ title, items, danger }: { title: string; items: string[]; danger?: boolean }) =>
  items.length ? (
    <div
      className={cn(
        'flex flex-col gap-2 border-[1.5px] border-dashed p-4',
        danger ? 'border-destructive/60' : 'border-border',
      )}
    >
      <Eyebrow
        as='p'
        tone={danger ? 'danger' : 'muted'}
      >
        {title}
      </Eyebrow>
      <Text
        as='ul'
        size='xs'
        tone='soft'
        className='flex flex-col gap-1.5'
      >
        {items.map(item => (
          <li key={item}>{item}</li>
        ))}
      </Text>
    </div>
  ) : null

// Что изменится в программе: только затронутые тренировки и упражнения, было → станет
export const PlanImportDiff = ({ report }: { report: ProgramImportReport }) => {
  const touched = report.complexes.filter(c => c.status !== 'same')

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex flex-col gap-1.5'>
        <Eyebrow as='p'>Программа «{report.programName}»</Eyebrow>
        <Poster size='md'>{report.hasChanges ? summaryText(report) || 'изменится порядок' : 'Изменений нет'}</Poster>
      </div>
      <Lines
        title='Ошибки — пока они есть, применить нельзя'
        items={report.errors}
        danger
      />
      <Lines
        title='Обрати внимание'
        items={report.warnings}
      />
      {touched.map((complex, i) => {
        const rows = complex.exercises.filter(e => e.status !== 'same')
        const untouched = complex.exercises.length - rows.length
        return (
          <div
            key={`${complex.name}-${i}`}
            className='border-foreground flex flex-col gap-3 border-[1.5px] p-4'
          >
            <div className='flex flex-col gap-1'>
              <Eyebrow
                as='p'
                tone={complex.status === 'removed' ? 'danger' : 'primary'}
              >
                {COMPLEX_STATUS_LABEL[complex.status]}
              </Eyebrow>
              <Title
                as='h3'
                size='sm'
              >
                {complex.name}
              </Title>
            </div>
            {complex.changes.map(change => (
              <Text
                key={change}
                size='xs'
                tone='soft'
              >
                {change}
              </Text>
            ))}
            {rows.map((exercise, j) => (
              <div
                key={`${exercise.name}-${j}`}
                className='border-border flex flex-col gap-1 border-t pt-3'
              >
                <div className='flex items-baseline justify-between gap-3'>
                  <Text
                    size='sm'
                    className='min-w-0'
                  >
                    {exercise.name}
                  </Text>
                  <Eyebrow
                    size='sm'
                    tone={exercise.status === 'removed' ? 'danger' : 'primary'}
                    className='shrink-0'
                  >
                    {EXERCISE_STATUS_LABEL[exercise.status]}
                  </Eyebrow>
                </div>
                {exercise.before && (
                  <Text
                    size='xs'
                    tone='muted'
                    className={cn(exercise.status !== 'removed' && 'line-through')}
                  >
                    {exercise.before}
                  </Text>
                )}
                {exercise.after && <Text size='sm'>{exercise.after}</Text>}
              </div>
            ))}
            {untouched > 0 && complex.status === 'changed' && (
              <Text
                size='2xs'
                tone='muted'
              >
                Остальные без изменений: {untouched}
              </Text>
            )}
          </div>
        )
      })}
    </div>
  )
}
