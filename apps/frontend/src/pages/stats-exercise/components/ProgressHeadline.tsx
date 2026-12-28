import { deltaText, setText, type StatsProgress, type StatsProgressItem } from '@sportbot/api/entities/stats'
import { Rise } from '@/shared/ui/kit/Reveal'
import { Tile } from '@/shared/ui/kit/Tile'
import { Poster, Text } from '@/shared/ui/kit/Typography'

const STATUS: Record<StatsProgressItem['status'], string | null> = {
  growing: null,
  flat: 'без изменений',
  stalled: 'стоит 3 недели',
  idle: null,
}

type Point = StatsProgress['points'][number]

/** Лучший подход: больше вес, при равном весе — больше повторов (как на бэке) */
const topOf = (points: Point[]) =>
  points.reduce((top, p) => (p.weight !== top.weight ? (p.weight > top.weight ? p : top) : p.reps > top.reps ? p : top))

type ProgressHeadlineProps = {
  summary: StatsProgressItem
  /** Точки выбранного периода */
  points: Point[]
  /** За период упражнение было только в суперсете */
  supersetOnly: boolean
  /** «за 3 месяца» */
  periodText: string
}

// Шапка упражнения: лучший подход за период крупно и рост за период. В периоде не делали — лучший за всё время
export const ProgressHeadline = ({ summary, points, supersetOnly, periodText }: ProgressHeadlineProps) => {
  const best = points.length ? topOf(points) : summary.best
  const delta = deltaText(summary.delta, summary.deltaUnit)
  const status = STATUS[summary.status]

  return (
    <Rise className='px-gutter'>
      <Tile className='flex flex-col gap-2'>
        <Text
          size='sm'
          className='text-sb-ink/55'
        >
          {points.length ? `Лучший подход ${periodText}` : 'Лучший подход за всё время'}
        </Text>
        <Poster
          size='3xl'
          numeric
          fit
          className='py-1 normal-case'
        >
          {setText(best, summary.unit, summary.weightMode)}
        </Poster>
        <div>
          {delta ? (
            <Text
              size='lg'
              tone={summary.delta > 0 ? 'primary' : 'inherit'}
              className='font-semibold'
            >
              {delta} {periodText}
            </Text>
          ) : (
            <Text
              size='sm'
              className='text-sb-ink/55'
            >
              {points.length ? `${periodText} ${status ?? 'без изменений'}` : `${periodText} ${supersetOnly ? 'только в суперсете' : 'не делали'}`}
            </Text>
          )}
          {delta && status && (
            <Text
              size='sm'
              className='text-sb-ink/55'
            >
              {status}
            </Text>
          )}
        </div>
      </Tile>
    </Rise>
  )
}
