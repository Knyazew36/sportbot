import type { ProgramImportReport } from '@sportbot/api/entities/program'
import { cn } from '@/shared/lib/utils'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text, Title } from '@/shared/ui/kit/Typography'

import { COMPLEX_STATUS_LABEL, EXERCISE_STATUS_LABEL, summaryText } from '../lib/import-labels'

const Lines = ({ title, items, danger }: { title: string; items: string[]; danger?: boolean }) =>
  items.length ? (
    <Tile className={cn('flex flex-col gap-2', danger && 'bg-sb-danger/10')}>
      <Title
        as='h3'
        size='sm'
        className={cn(danger && 'text-sb-danger')}
      >
        {title}
      </Title>
      <Text
        as='ul'
        size='xs'
        className='text-sb-ink/70 flex flex-col gap-1.5'
      >
        {items.map(item => (
          <li key={item}>{item}</li>
        ))}
      </Text>
    </Tile>
  ) : null

// Что изменится в программе: только затронутые тренировки и упражнения, было → станет
export const PlanImportDiff = ({ report }: { report: ProgramImportReport }) => {
  const touched = report.complexes.filter(c => c.status !== 'same')

  return (
    <div className='flex flex-col gap-2'>
      <div className='flex flex-col gap-1 px-2 py-2'>
        <Text
          size='xs'
          className='text-sb-ink/55'
        >
          Программа «{report.programName}»
        </Text>
        <Title
          as='h3'
          size='lg'
        >
          {report.hasChanges ? summaryText(report) || 'изменится порядок' : 'Изменений нет'}
        </Title>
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
          <Tile
            key={`${complex.name}-${i}`}
            className='flex flex-col gap-3'
          >
            <div className='flex flex-col gap-1'>
              <Title
                as='h3'
                size='sm'
              >
                {complex.name}
              </Title>
              <Text
                size='xs'
                className={complex.status === 'removed' ? 'text-sb-danger' : 'text-sb-blue'}
              >
                {COMPLEX_STATUS_LABEL[complex.status]}
              </Text>
            </div>
            {complex.changes.map(change => (
              <Text
                key={change}
                size='xs'
                className='text-sb-ink/70'
              >
                {change}
              </Text>
            ))}
            {rows.map((exercise, j) => (
              <div
                key={`${exercise.name}-${j}`}
                className='border-sb-ink/8 flex flex-col gap-1 border-t pt-3'
              >
                <div className='flex items-baseline justify-between gap-3'>
                  <Text
                    size='sm'
                    className='min-w-0 font-medium'
                  >
                    {exercise.name}
                  </Text>
                  <Text
                    size='2xs'
                    className={cn('shrink-0', exercise.status === 'removed' ? 'text-sb-danger' : 'text-sb-blue')}
                  >
                    {EXERCISE_STATUS_LABEL[exercise.status]}
                  </Text>
                </div>
                {exercise.before && (
                  <Text
                    size='xs'
                    className={cn('text-sb-ink/55', exercise.status !== 'removed' && 'line-through')}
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
                className='text-sb-ink/55'
              >
                Остальные без изменений: {untouched}
              </Text>
            )}
          </Tile>
        )
      })}
    </div>
  )
}
