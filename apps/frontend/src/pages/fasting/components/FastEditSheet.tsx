import { zodResolver } from '@hookform/resolvers/zod'
import { CheckIcon, Trash2Icon } from 'lucide-react'
import { useForm } from 'react-hook-form'

import { useState } from 'react'

import {
  type Fast,
  type FastEditInput,
  fastEditSchema,
  type FastEditValues,
  toLocalInput,
  useDeleteFast,
  useUpdateFast,
} from '@sportbot/api/entities/fasting'
import { applyFieldErrors } from '@/shared/lib/form'
import { formatDate } from '@/shared/lib/format'
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { SheetSection } from '@/shared/ui/kit/SheetSection'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'

import type { FastingFlow } from '../model/use-fasting-flow'

const EditForm = ({ fast, onDone }: { fast: Fast; onDone: () => void }) => {
  const update = useUpdateFast()
  const remove = useDeleteFast()
  // «Сейчас» берём один раз при открытии: потолок полей не должен ползти, пока форма открыта
  const [now] = useState(() => toLocalInput(Date.now()))
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<FastEditInput, unknown, FastEditValues>({
    resolver: zodResolver(fastEditSchema),
    defaultValues: { startedAt: toLocalInput(fast.startedAt), endedAt: fast.endedAt ? toLocalInput(fast.endedAt) : now },
  })

  return (
    <form
      onSubmit={handleSubmit(values =>
        update
          .mutateAsync({ id: fast.id, ...values })
          .then(onDone)
          .catch(error => applyFieldErrors(error, setError)),
      )}
    >
      <SheetSection className='gap-4 pb-6'>
        <SoftFieldBox
          label='Последняя еда'
          error={errors.startedAt?.message}
        >
          <SoftInput
            type='datetime-local'
            max={now}
            {...register('startedAt')}
          />
        </SoftFieldBox>
        <SoftFieldBox
          label='Первая еда'
          error={errors.endedAt?.message}
        >
          <SoftInput
            type='datetime-local'
            max={now}
            {...register('endedAt')}
          />
        </SoftFieldBox>
        <KeyButton
          type='submit'
          tone='blue'
          icon={CheckIcon}
          disabled={!isDirty || update.isPending}
        >
          Сохранить
        </KeyButton>
        <ConfirmAction
          trigger={
            <SoftButton
              variant='danger'
              size='lg'
            />
          }
          title='Удалить запись?'
          description='Голодание пропадёт из истории и из серии. Вернуть его не получится.'
          confirmLabel='Удалить'
          onConfirm={() => remove.mutateAsync(fast.id).then(onDone)}
        >
          <Trash2Icon aria-hidden />
          Удалить запись
        </ConfirmAction>
      </SheetSection>
    </form>
  )
}

// Правка записи из истории: время начала и конца, удаление
export const FastEditSheet = ({ flow }: { flow: FastingFlow }) => {
  const { fast, open } = flow.edit

  return (
    <Sheet
      open={open}
      onOpenChange={flow.setEditOpen}
    >
      <SheetContent className='sb-fast-scope'>
        <SheetHeader>
          <SheetTitle>Запись голодания</SheetTitle>
          <SheetDescription className='first-letter:uppercase'>
            {formatDate(fast?.endedAt, 'EEEE, d MMMM')}
          </SheetDescription>
        </SheetHeader>
        {fast && (
          <EditForm
            // Другая запись — форма с её значениями
            key={fast.id}
            fast={fast}
            onDone={() => flow.setEditOpen(false)}
          />
        )}
      </SheetContent>
    </Sheet>
  )
}
