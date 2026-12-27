import { pluralize } from '@front-cmdt/utils/pluralize'
import { CopyPlusIcon, CornerDownRightIcon, ListEndIcon } from 'lucide-react'
import { useNavigate } from 'react-router'

import { useState } from 'react'

import {
  type Program,
  type ProgramComplex,
  queueOf,
  useAddComplexVariant,
  useAttachComplexVariant,
  useDetachComplexVariant,
  variantsOf,
} from '@sportbot/api/entities/program'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { EXERCISE_FORMS } from '@/shared/lib/plural-forms'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SectionHead } from '@/shared/ui/kit/SectionHead'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Text } from '@/shared/ui/kit/Typography'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'

type ComplexVariantsProps = { program: Program; complex: ProgramComplex }

// Варианты тренировки: запасные составы на тот же день (зал занят, нет тренажёра). В очереди стоит
// только основная, вариант выбирают на «Сегодня», а засчитывается он как основная
export const ComplexVariants = ({ program, complex }: ComplexVariantsProps) => {
  const navigate = useNavigate()
  const addVariant = useAddComplexVariant()
  const attach = useAttachComplexVariant()
  const detach = useDetachComplexVariant()
  const [picking, setPicking] = useState(false)

  const complexTo = (complexId: number) => buildPath(ROUTES.PROGRAM_COMPLEX, { programId: program.id, complexId })
  const base = program.complexes.find(c => c.id === complex.variantOfId)
  const variants = variantsOf(program.complexes, complex.id)
  // Основной может стать только тренировка из очереди; со своими вариантами вариантом не становятся
  const bases = variants.length ? [] : queueOf(program.complexes).filter(c => c.id !== complex.id)

  const add = () =>
    addVariant
      .mutateAsync(complex.id)
      .then(next => {
        const known = new Set(program.complexes.map(c => c.id))
        const created = next.complexes.find(c => !known.has(c.id))
        if (created) navigate(complexTo(created.id))
      })
      // Ошибку уже показал общий тост
      .catch(() => undefined)

  if (base)
    return (
      <section className='flex min-w-0 flex-col gap-3'>
        <div className='flex flex-col gap-0.5'>
          <SectionHead title='Вариант' />
          <Text
            size='xs'
            className='text-sb-ink/55 px-5'
          >
            в очереди не стоит: выбираешь на «Сегодня» вместо основной
          </Text>
        </div>
        <div className='px-gutter flex flex-col gap-2.5'>
          <RowGroup>
            <Row
              icon={CornerDownRightIcon}
              title={base.name}
              meta='основная тренировка'
              to={complexTo(base.id)}
            />
          </RowGroup>
          <SoftButton
            className='w-full'
            disabled={detach.isPending}
            onClick={() => detach.mutate(complex.id)}
          >
            <ListEndIcon aria-hidden />
            Вернуть в очередь
          </SoftButton>
        </div>
      </section>
    )

  return (
    <section className='flex min-w-0 flex-col gap-3'>
      <div className='flex flex-col gap-0.5'>
        <SectionHead title='Варианты' />
        <Text
          size='xs'
          className='text-sb-ink/55 px-5'
        >
          запасной состав на тот же день: в очереди не стоит, выбираешь на «Сегодня»
        </Text>
      </div>
      <div className='px-gutter flex flex-col gap-2.5'>
        {variants.length > 0 && (
          <RowGroup>
            {variants.map(v => (
              <Row
                key={v.id}
                icon={CornerDownRightIcon}
                title={v.name}
                meta={pluralize(v.exercises.length, EXERCISE_FORMS)}
                to={complexTo(v.id)}
              />
            ))}
          </RowGroup>
        )}
        <SoftButton
          variant='tonal'
          className='w-full'
          disabled={addVariant.isPending}
          onClick={() => void add()}
        >
          <CopyPlusIcon aria-hidden />
          Добавить вариант
        </SoftButton>
        {bases.length > 0 && (
          <SoftButton
            className='w-full'
            onClick={() => setPicking(true)}
          >
            Сделать вариантом другой тренировки
          </SoftButton>
        )}
      </div>

      <Sheet
        open={picking}
        onOpenChange={setPicking}
      >
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Вариант какой тренировки?</SheetTitle>
            <SheetDescription>«{complex.name}» уйдёт из очереди и станет запасной для выбранной.</SheetDescription>
          </SheetHeader>
          <div className='px-gutter pb-6'>
            <RowGroup>
              {bases.map(b => (
                <Row
                  key={b.id}
                  title={b.name}
                  meta={pluralize(b.exercises.length, EXERCISE_FORMS)}
                  disabled={attach.isPending}
                  onClick={() => {
                    attach.mutate({ id: complex.id, baseId: b.id })
                    setPicking(false)
                  }}
                />
              ))}
            </RowGroup>
          </div>
        </SheetContent>
      </Sheet>
    </section>
  )
}
