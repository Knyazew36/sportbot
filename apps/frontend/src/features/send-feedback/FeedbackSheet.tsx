import { zodResolver } from '@hookform/resolvers/zod'
import { feedbackSchema, type FeedbackValues, useSendFeedback } from '@sportbot/api/entities/feedback'
import { useForm } from 'react-hook-form'

import { applyFieldErrors } from '@/shared/lib/form'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { SheetSection } from '@/shared/ui/kit/SheetSection'
import { SoftFieldBox, SoftTextarea } from '@/shared/ui/kit/SoftField'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'
import { SendIcon } from 'lucide-react'

type FeedbackSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const FeedbackForm = ({ onDone }: { onDone: () => void }) => {
  const send = useSendFeedback()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FeedbackValues>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: { text: '' },
  })

  return (
    <form
      onSubmit={handleSubmit(values =>
        send
          .mutateAsync(values)
          .then(onDone)
          .catch(error => applyFieldErrors(error, setError)),
      )}
    >
      <SheetSection className='pb-6'>
        <SoftFieldBox
          label='Твоё сообщение'
          error={errors.text?.message}
        >
          <SoftTextarea
            placeholder='Что бесит, что сломалось, чего не хватает? Хоть одна строчка — мы читаем каждое сообщение'
            maxLength={1000}
            rows={5}
            {...register('text')}
          />
        </SoftFieldBox>
        <KeyButton
          type='submit'
          icon={SendIcon}
          disabled={send.isPending}
        >
          Отправить
        </KeyButton>
      </SheetSection>
    </form>
  )
}

// Идея: короткое сообщение команде из профиля
export const FeedbackSheet = ({ open, onOpenChange }: FeedbackSheetProps) => (
  <Sheet
    open={open}
    onOpenChange={onOpenChange}
  >
    <SheetContent>
      <SheetHeader>
        <SheetTitle>Идея</SheetTitle>
        <SheetDescription>
          Нашёл баг, неудобное место или придумал, чего не хватает? Напиши — приложение делается под вас, и ваши слова
          решают, что мы поправим первым
        </SheetDescription>
      </SheetHeader>
      {/* Форма монтируется только при открытии, поэтому поля сбрасываются сами */}
      {open && <FeedbackForm onDone={() => onOpenChange(false)} />}
    </SheetContent>
  </Sheet>
)
