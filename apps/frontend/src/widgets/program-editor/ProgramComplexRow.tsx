import { complexLetter, type ProgramComplex } from '@sportbot/api/entities/program'
import { pluralize } from '@front-cmdt/utils/pluralize'
import { SortableRow } from '@/shared/ui/kit/SortableList'
import { Text, Title } from '@/shared/ui/kit/Typography'
import { EXERCISE_FORMS, SET_FORMS, VARIANT_FORMS } from '@/shared/lib/plural-forms'

// Сколько упражнений показать в строке: больше — строка распухает, меньше — не видно, что это тренировка
const PREVIEW = 3

type ProgramComplexRowProps = {
  complex: ProgramComplex
  index: number
  /** Сколько у тренировки вариантов: они на её странице, в очереди не стоят */
  variantCount?: number
  /** Страница комплекса */
  to: string
  /** Строку отпустили после перетаскивания — сохранить новый порядок */
  onDrop: () => void
}

// Тренировка в очереди программы: ручка для перетаскивания и переход на её страницу.
// Первые упражнения видны прямо в строке — так понятно, что это целое занятие, а не папка
export const ProgramComplexRow = ({ complex, index, variantCount = 0, to, onDrop }: ProgramComplexRowProps) => {
  const names = complex.exercises.slice(0, PREVIEW).map(e => e.name)
  const more = complex.exercises.length - names.length
  const sets = complex.exercises.reduce((sum, e) => sum + e.sets, 0)
  const counts = [
    pluralize(complex.exercises.length, EXERCISE_FORMS),
    pluralize(sets, SET_FORMS),
    ...(variantCount ? [`ещё ${pluralize(variantCount, VARIANT_FORMS)}`] : []),
  ].join(', ')

  return (
    <SortableRow
      value={complex.id}
      onDrop={onDrop}
      to={to}
      handleLabel={`Перетащить тренировку «${complex.name}»`}
      lead={
        <Title
          as='span'
          size='xl'
          tone='primary'
        >
          {complexLetter(index)}
        </Title>
      }
      title={complex.name}
      meta={
        <span className='flex flex-col gap-0.5'>
          {complex.isNext && (
            <Text
              as='span'
              size='xs'
              className='text-sb-blue font-semibold'
            >
              следующая
            </Text>
          )}
          {names.length > 0 ? (
            <>
              <Text
                as='span'
                size='sm'
                className='text-sb-ink/70 line-clamp-2'
              >
                {names.join(', ')}
                {more > 0 && `, ещё ${more}`}
              </Text>
              <Text
                as='span'
                size='xs'
              >
                {counts}
              </Text>
            </>
          ) : (
            <Text
              as='span'
              size='xs'
            >
              пусто — добавь упражнения
            </Text>
          )}
        </span>
      }
    />
  )
}
