import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import { rejectComplaintSchema, type RejectComplaintValues, useCloseComplaint } from '@sportbot/api/entities/admin'
import { applyFieldErrors } from '@/shared/lib/form'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftFieldBox, SoftTextarea } from '@/shared/ui/kit/SoftField'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'

type RejectComplaintSheetProps = {
  /** Жалоба, которую отклоняем; null — шторка закрыта */
  complaint: { id: number; entryName: string; isProposal: boolean } | null
  onClose: () => void
}

const RejectForm = ({ id, onDone }: { id: number; onDone: () => void }) => {
  const close = useCloseComplaint()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RejectComplaintValues>({ resolver: zodResolver(rejectComplaintSchema), defaultValues: { reason: '' } })

  return (
    <form
      className='px-gutter flex flex-col gap-3 pb-6'
      onSubmit={handleSubmit(({ reason }) =>
        close
          .mutateAsync({ id, status: 'REJECTED', reason: reason || undefined })
          .then(onDone)
          .catch(error => applyFieldErrors(error, setError)),
      )}
    >
      <SoftFieldBox
        label='Причина'
        error={errors.reason?.message}
      >
        <SoftTextarea
          placeholder='Например: на картинке как раз верное упражнение'
          maxLength={200}
          {...register('reason')}
        />
      </SoftFieldBox>
      <SoftButton
        type='submit'
        variant='danger'
        size='lg'
        className='w-full'
        disabled={close.isPending}
      >
        Отклонить
      </SoftButton>
    </form>
  )
}

// Отказ с причиной: бот перешлёт её автору жалобы или правки
export const RejectComplaintSheet = ({ complaint, onClose }: RejectComplaintSheetProps) => (
  <Sheet
    open={!!complaint}
    onOpenChange={open => !open && onClose()}
  >
    <SheetContent>
      <SheetHeader>
        <SheetTitle>{complaint?.isProposal ? 'Отклонить правку' : 'Отклонить жалобу'}</SheetTitle>
        <SheetDescription>{complaint && `«${complaint.entryName}», причину увидит автор`}</SheetDescription>
      </SheetHeader>
      {complaint && (
        <RejectForm
          key={complaint.id}
          id={complaint.id}
          onDone={onClose}
        />
      )}
    </SheetContent>
  </Sheet>
)
