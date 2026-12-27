import { WEEKLY_SETS_MAX, WEEKLY_SETS_MIN } from '@sportbot/api/lib/strength'
import { ChevronRightIcon } from 'lucide-react'
import { Link } from 'react-router'

import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'
import { RangeBar } from '@/shared/ui/kit/RangeBar'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { Tile } from '@/shared/ui/kit/Tile'
import { Poster, Text } from '@/shared/ui/kit/Typography'

import { ZONE_LABEL, zoneOf } from './muscle-zones'

export type MuscleLoadItem = { muscleId?: number; name: string; sets: number; forgotten?: boolean }

type MuscleLoadProps = {
  items: MuscleLoadItem[]
  title?: string
  /** Пояснение к числам справа от заголовка */
  aside?: string
  /** Что значат цифры */
  note?: string
  /** Вывод словами над списком: что отстаёт и что забыто */
  summary?: ReactNode
  /** Карта тела над полосами */
  map?: ReactNode
  /** Куда ведёт мышца: прогресс весов по ней. Без него строки не нажимаются (превью) */
  linkTo?: (item: MuscleLoadItem) => string
}

// Нагрузка по мышцам: полосы в подходах, забытые группы отмечены пунктиром
export const MuscleLoad = ({
  items,
  title = 'Нагрузка по мышцам',
  aside = 'подходов за неделю',
  note = 'Подходы на мышцу: основная в упражнении — 1, вспомогательная — 0,5.',
  summary,
  map,
  linkTo,
}: MuscleLoadProps) => {
  // Шкала не короче нормы, иначе зона 10–20 не поместилась бы
  const max = Math.max(...items.map(m => m.sets), WEEKLY_SETS_MAX)
  const rowClass = cn(
    'grid min-h-10 items-center gap-2.5',
    linkTo ? 'grid-cols-[92px_1fr_32px_16px]' : 'grid-cols-[92px_1fr_32px]',
  )
  return (
    <SoftSection
      title={title}
      aside={aside}
      note={note}
    >
      {summary && (
        <Tile tone='accent'>
          <Text
            size='sm'
            className='font-medium'
          >
            {summary}
          </Text>
        </Tile>
      )}
      {map}
      {items.length > 0 && (
        <Tile className='flex flex-col gap-1'>
          {/* Шкала одна на все строки: без чисел зона ориентира была бы просто полосой */}
          <div
            aria-hidden
            className={rowClass}
          >
            <span />
            <Text
              as='span'
              size='2xs'
              className='text-sb-ink/55 relative h-4'
            >
              <span className='absolute left-0'>0</span>
              <span
                className='absolute -translate-x-1/2'
                style={{ left: `${(WEEKLY_SETS_MIN / max) * 100}%` }}
              >
                {WEEKLY_SETS_MIN}
              </span>
              <span
                className='absolute -translate-x-1/2'
                style={{ left: `${(WEEKLY_SETS_MAX / max) * 100}%` }}
              >
                {WEEKLY_SETS_MAX}
              </span>
            </Text>
          </div>
          <ul className='flex flex-col gap-1'>
            {items.map((m, i) => (
              <MuscleRow
                key={m.name}
                to={linkTo?.(m)}
                className={rowClass}
                label={`${m.name}: ${m.sets.toString().replace('.', ',')} подходов в неделю, ${ZONE_LABEL[zoneOf(m)]}`}
              >
                <span className='flex min-w-0 flex-col gap-0.5'>
                  <Text
                    as='span'
                    size='sm'
                    className={cn('font-medium wrap-break-word', m.forgotten && 'text-sb-ink/55')}
                  >
                    {m.name}
                  </Text>
                  {!m.forgotten && (
                    <Text
                      as='span'
                      size='2xs'
                      className='text-sb-ink/55'
                    >
                      {ZONE_LABEL[zoneOf(m)]}
                    </Text>
                  )}
                </span>
                {m.forgotten ? (
                  <Text
                    as='span'
                    size='2xs'
                    className='border-sb-ink/20 text-sb-ink/55 flex h-6 items-center rounded-full border border-dashed px-2.5'
                  >
                    забыто
                  </Text>
                ) : (
                  <RangeBar
                    value={m.sets}
                    max={max}
                    from={WEEKLY_SETS_MIN}
                    to={WEEKLY_SETS_MAX}
                    delay={0.25 + i * 0.05}
                  />
                )}
                <Poster
                  as='span'
                  size='xs'
                  className='text-right'
                >
                  {m.sets.toString().replace('.', ',')}
                </Poster>
                {linkTo && (
                  <ChevronRightIcon
                    className='text-sb-ink/35 size-4'
                    aria-hidden
                  />
                )}
              </MuscleRow>
            ))}
          </ul>
        </Tile>
      )}
    </SoftSection>
  )
}

type MuscleRowProps = { to?: string; className: string; label: string; children: ReactNode }

// Строка мышцы: со ссылкой — вся строка нажимается и ведёт на прогресс весов
const MuscleRow = ({ to, className, label, children }: MuscleRowProps) => (
  <li>
    {to ? (
      <Link
        to={to}
        aria-label={label}
        className={cn(
          className,
          'rounded-inner active:bg-sb-ink/5 focus-visible:outline-2 focus-visible:outline-(--sb-focus,var(--sb-blue))',
        )}
      >
        {children}
      </Link>
    ) : (
      <div
        role='img'
        aria-label={label}
        className={className}
      >
        {children}
      </div>
    )}
  </li>
)
