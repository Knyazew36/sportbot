import { type ReactNode, useEffect, useRef, useState } from 'react'

import { EXERCISE_FORMS, VARIANT_FORMS } from '@/shared/lib/plural-forms'
import { pluralize } from '@front-cmdt/utils/pluralize'
import { complexLetter, type ProgramComplex, queueOf, variantsOf } from '@sportbot/api/entities/program'
import { Rail, RailItem } from '@/shared/ui/kit/Rail'
import { SectionHead } from '@/shared/ui/kit/SectionHead'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text, Title } from '@/shared/ui/kit/Typography'

import { ComplexSheet } from './ComplexSheet'

type ComplexQueueProps = {
  complexes: ProgramComplex[]
  /** Какая плитка подсвечена: следующая по очереди или выбранная на сегодня */
  activeId: number | undefined
  /** Подпись подсвеченной плитки: «следующая» */
  activeLabel?: string
  aside?: string
  /** Выбор комплекса из шторки; без него шторка только показывает состав */
  onPick?: (id: number) => void
  pickLabel?: string
  /** Своё действие в шторке комплекса вместо выбора */
  action?: (complex: ProgramComplex, close: () => void) => ReactNode
  /** Последняя плитка ленты, например «Добавить тренировку» */
  trailing?: ReactNode
}

// Очередь комплексов программы лентой плиток. Плитка открывает состав комплекса в шторке.
// Варианты в ленте не стоят: плитка основной тренировки показывает их число, а шторка — их составы
export const ComplexQueue = ({
  complexes,
  activeId,
  activeLabel,
  aside,
  onPick,
  pickLabel,
  action,
  trailing,
}: ComplexQueueProps) => {
  const [opened, setOpened] = useState<{ complex: ProgramComplex; index: number } | null>(null)
  const listRef = useRef<HTMLOListElement>(null)

  // Активная плитка может уехать за край ленты — прокручиваем к ней только ленту, страницу не трогаем
  useEffect(() => {
    const list = listRef.current
    const item = list?.querySelector<HTMLElement>(`[data-complex-id="${activeId}"]`)
    if (!list || !item) return
    const shift = item.getBoundingClientRect().left - list.getBoundingClientRect().left
    const left = list.scrollLeft + shift - (list.clientWidth - item.offsetWidth) / 2
    list.scrollTo({ left: Math.max(left, 0), behavior: 'smooth' })
  }, [activeId, complexes.length])

  return (
    <section className='flex min-w-0 flex-col gap-3'>
      <div className='flex flex-col gap-0.5'>
        <SectionHead title='Очередь тренировок' />
        {aside && (
          <Text
            size='xs'
            className='text-sb-ink/55 px-5'
          >
            {aside}
          </Text>
        )}
      </div>
      {/* Край ленты — как у карточек экрана (gutter), а не как у текста шапок: плитки стоят в одну линию с остальными */}
      <Rail
        ref={listRef}
        className='scroll-px-gutter px-gutter'
      >
        {queueOf(complexes).map((c, i) => (
          <RailItem
            key={c.id}
            data-complex-id={c.id}
            className='w-[150px]'
          >
            <Tile
              tone={c.id === activeId ? 'accent' : 'sheet'}
              className='flex min-h-[148px] flex-col justify-between gap-3'
              onClick={() => setOpened({ complex: c, index: i })}
            >
              <span className='flex items-center justify-between gap-2'>
                <Title
                  as='span'
                  size='xl'
                  tone='primary'
                >
                  {complexLetter(i)}
                </Title>
                {c.id === activeId && activeLabel && (
                  <Text
                    as='span'
                    size='2xs'
                    className='text-sb-blue font-semibold'
                  >
                    {activeLabel}
                  </Text>
                )}
              </span>
              <span className='flex min-w-0 flex-col gap-1'>
                <Title
                  as='span'
                  size='sm'
                  className='line-clamp-3'
                >
                  {c.name}
                </Title>
                <Text
                  as='span'
                  size='2xs'
                  className='text-sb-ink/55'
                >
                  {pluralize(c.exercises.length, EXERCISE_FORMS)}
                  {variantsOf(complexes, c.id).length > 0 &&
                    `, ещё ${pluralize(variantsOf(complexes, c.id).length, VARIANT_FORMS)}`}
                </Text>
              </span>
            </Tile>
          </RailItem>
        ))}
        {trailing && <RailItem className='w-[150px]'>{trailing}</RailItem>}
      </Rail>
      <ComplexSheet
        complex={opened}
        variants={opened ? variantsOf(complexes, opened.complex.id) : []}
        onClose={() => setOpened(null)}
        activeId={activeId}
        onPick={onPick}
        pickLabel={pickLabel}
        action={action}
      />
    </section>
  )
}
