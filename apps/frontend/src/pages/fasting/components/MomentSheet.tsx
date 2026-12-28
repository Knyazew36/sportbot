import { zodResolver } from '@hookform/resolvers/zod'
import { CheckIcon } from 'lucide-react'
import { useForm } from 'react-hook-form'

import { type FastMomentInput, fastMomentSchema, toLocalInput } from '@sportbot/api/entities/fasting'
import { applyFieldErrors } from '@/shared/lib/form'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { SheetSection } from '@/shared/ui/kit/SheetSection'
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'

import { MOMENT_TEXT } from '../model/moment-text'
import type { FastingFlow } from '../model/use-fasting-flow'

// Форма живёт отдельным компонентом: значение по умолчанию берётся в момент открытия шторки
const MomentForm = ({ flow }: { flow: FastingFlow }) => {
  const { kind, active } = flow.moment
  const text = MOMENT_TEXT[kind]
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FastMomentInput, unknown, string>({
    resolver: zodResolver(fastMomentSchema),
    // Начало идущего голодания правим от его текущего значения, остальное — от «сейчас»
    defaultValues: { at: toLocalInput(kind === 'restart' && active ? active.startedAt : flow.now) },
  })

  return (
    <form onSubmit={handleSubmit(at => flow.submitMoment(at).catch(error => applyFieldErrors(error, setError)))}>
      <SheetSection className='pb-6'>
        <SoftFieldBox
          label={text.label}
          error={errors.at?.message}
        >
          <SoftInput
            type='datetime-local'
            max={toLocalInput(flow.now)}
            // Конец не может быть раньше начала идущего голодания
            min={kind === 'finish' && active ? toLocalInput(active.startedAt) : undefined}
            {...register('at')}
          />
        </SoftFieldBox>
        <KeyButton
          type='submit'
          tone='blue'
          icon={CheckIcon}
          disabled={isSubmitting}
        >
          {text.submit}
        </KeyButton>
      </SheetSection>
    </form>
  )
}

// «Забыл нажать»: начать или закончить голодание задним числом, поправить начало идущего
export const MomentSheet = ({ flow }: { flow: FastingFlow }) => {
  const text = MOMENT_TEXT[flow.moment.kind]

  return (
    <Sheet
      open={flow.moment.open}
      onOpenChange={flow.setMomentOpen}
    >
      <SheetContent className='sb-fast-scope'>
        <SheetHeader>
          <SheetTitle>{text.title}</SheetTitle>
          <SheetDescription>{text.description}</SheetDescription>
        </SheetHeader>
        <MomentForm flow={flow} />
      </SheetContent>
    </Sheet>
  )
}
