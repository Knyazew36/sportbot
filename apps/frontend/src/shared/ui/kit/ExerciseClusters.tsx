import { Fragment, type ReactNode } from 'react'

import { supersetLabels, supersetLetter } from '@sportbot/api/lib/superset'

import { Text } from './Typography'

type ExerciseClustersProps<T> = {
  items: T[]
  /** Строка упражнения (Row); label — «A1» у участника суперсета, иначе null */
  children: (item: T, index: number, label: string | null) => ReactNode
}

// Строки внутри RowGroup: суперсет собран в свою подложку с подписью, чтобы было видно,
// что эти упражнения делаются вместе по кругу
export const ExerciseClusters = <T extends { superset: number | null }>({ items, children }: ExerciseClustersProps<T>) => {
  const labels = supersetLabels(items)
  const blocks: { superset: number | null; indexes: number[] }[] = []
  items.forEach((item, i) => {
    const last = blocks.at(-1)
    if (last && item.superset !== null && last.superset === item.superset) last.indexes.push(i)
    else blocks.push({ superset: item.superset, indexes: [i] })
  })

  return blocks.map(block => {
    const rows = block.indexes.map(i => <Fragment key={i}>{children(items[i]!, i, labels[i] ?? null)}</Fragment>)
    if (block.superset === null) return rows
    return (
      <li
        key={`s${block.superset}`}
        className='bg-sb-ink/4 rounded-inner m-1.5'
      >
        <Text
          size='xs'
          className='text-sb-ink/55 px-2.5 pt-2.5 font-semibold'
        >
          Суперсет {supersetLetter(block.superset)}
        </Text>
        <ul className='[&>li]:px-2.5'>{rows}</ul>
      </li>
    )
  })
}
