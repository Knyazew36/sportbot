import { pluralize } from '@front-cmdt/utils/pluralize'

import { complexLetter, type ProgramComplex } from '@sportbot/api/entities/program'
import { SET_FORMS } from '@/shared/lib/plural-forms'
import { Text, Title } from '@/shared/ui/kit/Typography'

import { ComplexPlanList } from './ComplexPlanList'

type ComplexSectionProps = {
  complex: ProgramComplex
  /** Место в очереди: из него буква */
  index: number
  numbered?: boolean
  onSelect?: (exercise: { id: number; name: string }) => void
}

// Тренировка программы целиком: название, подпись с буквой и подходами, план.
// Дни идут подряд и однотипны — без шапки сливались бы в один список
export const ComplexSection = ({ complex, index, numbered, onSelect }: ComplexSectionProps) => {
  const sets = complex.exercises.reduce((sum, e) => sum + e.sets, 0)

  return (
    <section className='flex min-w-0 flex-col gap-2.5'>
      <header className='flex flex-col gap-0.5 px-2'>
        <Title
          as='h2'
          size='lg'
        >
          {complex.name}
        </Title>
        <Text
          size='xs'
          className='text-sb-ink/55'
        >
          {complex.variantOfId == null ? 'Тренировка' : 'Вариант тренировки'} {complexLetter(index)},{' '}
          {pluralize(sets, SET_FORMS)}
        </Text>
      </header>
      <ComplexPlanList
        complex={complex}
        numbered={numbered}
        onSelect={onSelect}
      />
    </section>
  )
}
