import { zodResolver } from '@hookform/resolvers/zod'
import { CheckIcon, SendIcon } from 'lucide-react'
import { FormProvider, useForm } from 'react-hook-form'

import { useState } from 'react'

import {
  type CatalogStretch,
  type StretchProposalInput,
  stretchProposalSchema,
  type StretchProposalValues,
  toTextList,
  useProposeStretch,
  useUploadEntryImage,
} from '@sportbot/api/entities/catalog'
import { applyFieldErrors } from '@/shared/lib/form'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftFieldBox, SoftTextarea } from '@/shared/ui/kit/SoftField'
import { Text } from '@/shared/ui/kit/Typography'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'

import { FieldSection } from './FieldSection'
import { StretchFields } from './StretchFields'

const FORM_ID = 'stretch-proposal'

type StretchEditSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  stretch: CatalogStretch
}

const ProposalForm = ({ stretch, onSent }: { stretch: CatalogStretch; onSent: () => void }) => {
  const propose = useProposeStretch()
  const upload = useUploadEntryImage()
  const form = useForm<StretchProposalInput, unknown, StretchProposalValues>({
    resolver: zodResolver(stretchProposalSchema),
    defaultValues: {
      name: stretch.name,
      howTo: stretch.howTo ?? '',
      steps: toTextList(stretch.steps),
      mistakes: toTextList(stretch.mistakes),
      holdSeconds: String(stretch.holdSeconds),
      perSide: stretch.perSide,
      muscles: stretch.muscles.map(m => m.id),
      comment: '',
    },
  })
  const { comment: _comment, ...changed } = form.formState.dirtyFields

  return (
    <FormProvider {...form}>
      <form
        id={FORM_ID}
        className='flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain pt-1 pb-4'
        // Бэк сам оставит только реально изменённые поля — шлём форму целиком
        onSubmit={form.handleSubmit(({ comment, ...values }) =>
          propose
            .mutateAsync({ stretchId: stretch.id, comment: comment || undefined, ...values })
            .then(onSent)
            .catch(error => applyFieldErrors(error, form.setError)),
        )}
      >
        <StretchFields
          initialImageUrl={stretch.imageUrl}
          upload={upload}
        />
        <FieldSection title='Комментарий'>
          <SoftFieldBox
            label='Что было не так'
            error={form.formState.errors.comment?.message}
          >
            <SoftTextarea
              placeholder='Например: на картинке другое упражнение'
              maxLength={500}
              {...form.register('comment')}
            />
          </SoftFieldBox>
        </FieldSection>
      </form>
      <SheetFooter>
        <KeyButton
          type='submit'
          form={FORM_ID}
          icon={SendIcon}
          // Один комментарий — не правка: для него есть жалоба текстом
          disabled={!Object.keys(changed).length || propose.isPending || upload.isPending}
        >
          На модерацию
        </KeyButton>
      </SheetFooter>
    </FormProvider>
  )
}

// «Предложить правку» растяжки — как у упражнения: правка полями уходит администратору (business-tz, 5.7)
export const StretchEditSheet = ({ open, onOpenChange, stretch }: StretchEditSheetProps) => {
  const [sent, setSent] = useState(false)

  const close = (next: boolean) => {
    onOpenChange(next)
    if (!next) setSent(false)
  }

  return (
    <Sheet
      open={open}
      onOpenChange={close}
    >
      <SheetContent className={sent ? undefined : 'data-[side=bottom]:h-[88svh]'}>
        <SheetHeader>
          <SheetTitle>{sent ? 'Спасибо!' : 'Предложить правку'}</SheetTitle>
          <SheetDescription>
            {sent ? 'Правка у администратора. Бот напишет, когда её проверят.' : `«${stretch.name}»`}
          </SheetDescription>
        </SheetHeader>
        {sent ? (
          <div className='px-gutter flex flex-col gap-3 pb-6'>
            <SoftButton
              size='lg'
              onClick={() => close(false)}
            >
              <CheckIcon aria-hidden />
              Готово
            </SoftButton>
          </div>
        ) : (
          open && (
            <>
              <Text
                size='sm'
                className='text-sb-ink/55 px-gutter pb-2'
              >
                Поправь, что неверно. Запись изменится после проверки администратором.
              </Text>
              <ProposalForm
                stretch={stretch}
                onSent={() => setSent(true)}
              />
            </>
          )
        )}
      </SheetContent>
    </Sheet>
  )
}
