import type { ReactNode } from 'react'

import { type ProgramComplex, queueIndexOf } from '@sportbot/api/entities/program'
import { SheetSection } from '@/shared/ui/kit/SheetSection'
import { SkeletonRows } from '@/shared/ui/kit/Skeleton'
import { Text } from '@/shared/ui/kit/Typography'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'

import { ComplexSection } from './ComplexSection'

export type PreviewProgram = {
  name: string
  description?: string | null
  complexes: ProgramComplex[]
}

type ProgramPreviewSheetProps = {
  program: PreviewProgram | null
  onOpenChange: (open: boolean) => void
  note?: ReactNode
  action?: ReactNode
  /** Состав ещё грузится: шторка уже открыта по строке списка, комплексы подъедут */
  loading?: boolean
}

// Состав программы без ухода с экрана: шаблон на шаге онбординга, программа друга в его профиле.
// Данные приносит вызывающий — шторка ничего не запрашивает
export const ProgramPreviewSheet = ({ program, onOpenChange, note, action, loading }: ProgramPreviewSheetProps) => (
  <Sheet
    open={program != null}
    onOpenChange={onOpenChange}
  >
    <SheetContent fullHeight>
      <SheetHeader>
        <SheetTitle>{program?.name ?? 'Программа'}</SheetTitle>
        <SheetDescription>{program?.description || 'Тренировки идут по очереди, по кругу.'}</SheetDescription>
      </SheetHeader>
      <SheetSection className='min-h-0 flex-1 gap-6 overflow-y-auto'>
        {loading && <SkeletonRows rows={4} />}
        {!loading && program && program.complexes.length === 0 && (
          <Text className='text-sb-ink/55 px-1'>Тренировок пока нет.</Text>
        )}
        {program?.complexes.map(c => (
          <ComplexSection
            key={c.id}
            complex={c}
            index={queueIndexOf(program.complexes, c.id)}
          />
        ))}
        {note && (
          <Text
            as='div'
            size='xs'
            className='text-sb-ink/55 px-1'
          >
            {note}
          </Text>
        )}
      </SheetSection>
      {action && <div className='px-gutter pt-2 pb-6'>{action}</div>}
    </SheetContent>
  </Sheet>
)
