import { WEEKLY_SETS_MAX, WEEKLY_SETS_MIN } from '@sportbot/api/lib/strength'
import { ChevronRightIcon } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router'

import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'
import { Eyebrow, Poster, Text } from '@/shared/ui/kit/Typography'

import { ZONE_LABEL, zoneOf } from './muscle-zones'
import { StatsSection } from './StatsSection'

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

// Нагрузка по мышцам: полосы в подходах, забытые группы заштрихованы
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
    'grid items-center gap-3',
    linkTo ? 'grid-cols-[104px_1fr_44px_16px]' : 'grid-cols-[104px_1fr_44px]',
  )
  return (
    <StatsSection
      title={title}
      aside={aside}
      note={note}
    >
      {summary && <Text size='sm'>{summary}</Text>}
      {map}
      {/* Шкала одна на все строки: без чисел зона ориентира была бы просто полосой */}
      <div
        aria-hidden
        className={cn(rowClass, !items.length && 'hidden')}
      >
        <span />
        <Text as='span' size='2xs' className='text-foreground/70 relative h-4'>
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
      <ul className='flex flex-col gap-2'>
        {items.map((m, i) => (
          <MuscleRow
            key={m.name}
            to={linkTo?.(m)}
            className={rowClass}
            label={`${m.name}: ${m.sets.toString().replace('.', ',')} подходов в неделю, ${ZONE_LABEL[zoneOf(m)]}`}
          >
            <Text
              as='span'
              size='sm'
              tone={m.forgotten ? 'muted' : 'inherit'}
            >
              {m.name}
              {!m.forgotten && (
                <Eyebrow
                  size='sm'
                  className='mt-0.5 block'
                >
                  {ZONE_LABEL[zoneOf(m)]}
                </Eyebrow>
              )}
            </Text>
            {m.forgotten ? (
              <span className='hatch border-foreground/30 text-foreground/70 flex h-6 items-center border border-dashed px-2'>
                <Eyebrow
                  size='sm'
                  tone='inherit'
                  className='bg-background px-1'
                >
                  забыто
                </Eyebrow>
              </span>
            ) : (
              <span className='relative h-6'>
                {/* Зона нормы: подсказывает, мало или много, не споря с самой полосой */}
                <span
                  aria-hidden
                  className='bg-primary/10 border-primary/40 absolute inset-y-0 border-x border-dashed'
                  style={{
                    left: `${(WEEKLY_SETS_MIN / max) * 100}%`,
                    width: `${((WEEKLY_SETS_MAX - WEEKLY_SETS_MIN) / max) * 100}%`,
                  }}
                />
                <motion.span
                  className='bg-primary relative block h-full rounded-r-[4px]'
                  initial={{ width: 0 }}
                  animate={{ width: `${(m.sets / max) * 100}%` }}
                  transition={{ delay: 0.25 + i * 0.05, duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
                />
              </span>
            )}
            <Poster
              as='span'
              size='sm'
              className='text-right'
            >
              {m.sets.toString().replace('.', ',')}
            </Poster>
            {linkTo && <ChevronRightIcon className='text-foreground/40 size-4' />}
          </MuscleRow>
        ))}
      </ul>
    </StatsSection>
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
        className={cn(className, 'active:bg-foreground/5 -mx-1 px-1 py-0.5')}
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
