import { zodResolver } from '@hookform/resolvers/zod'
import { CheckIcon, PlusIcon } from 'lucide-react'
import { Controller, useForm, useWatch } from 'react-hook-form'

import { useState } from 'react'

import { useJoints } from '@sportbot/api/entities/catalog'
import { useCreateLimitation, useDeleteLimitation, useLimitations } from '@sportbot/api/entities/limitation'
import { type LimitationInput, limitationSchema, type LimitationValues } from '@sportbot/api/entities/profile'
import { applyFieldErrors } from '@/shared/lib/form'
import { formatDate } from '@/shared/lib/format'
import { Chip } from '@/shared/ui/kit/Chip'
import { ErrorText } from '@/shared/ui/kit/ErrorText'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SheetSection } from '@/shared/ui/kit/SheetSection'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text } from '@/shared/ui/kit/Typography'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'

import { TermFields } from './TermFields'

const LimitationForm = ({ onDone }: { onDone: () => void }) => {
  const joints = useJoints()
  const create = useCreateLimitation()
  const {
    control,
    handleSubmit,
    register,
    setValue,
    setError,
    formState: { errors },
  } = useForm<LimitationInput, unknown, LimitationValues>({
    resolver: zodResolver(limitationSchema),
    defaultValues: { jointId: 0, term: 'date', endDate: '' },
  })
  const term = useWatch({ control, name: 'term' })

  return (
    <form
      className='min-h-0 overflow-y-auto pb-6'
      onSubmit={handleSubmit(values =>
        create
          .mutateAsync(values)
          .then(onDone)
          .catch(error => applyFieldErrors(error, setError)),
      )}
    >
      <SheetSection title='Зона'>
        <Controller
          control={control}
          name='jointId'
          render={({ field }) => (
            <div
              role='group'
              aria-label='Зона'
              className='flex flex-wrap gap-2'
            >
              {(joints.data ?? []).map(j => (
                <Chip
                  key={j.id}
                  selected={field.value === j.id}
                  onClick={() => field.onChange(j.id)}
                >
                  {j.name}
                </Chip>
              ))}
            </div>
          )}
        />
        <ErrorText errors={errors.jointId} />
      </SheetSection>
      <SheetSection title='Срок'>
        <TermFields
          term={term}
          onTermChange={v => setValue('term', v)}
          dateProps={register('endDate')}
          error={errors.endDate}
          dateLabel='До какой даты'
        />
        <KeyButton
          type='submit'
          icon={CheckIcon}
          disabled={create.isPending}
        >
          Добавить
        </KeyButton>
      </SheetSection>
    </form>
  )
}

// Ограничения по суставам (frontend-tz, 13.4): ⚠️ в комплексе и фильтр аналогов при замене
export const LimitsSection = ({ title }: { title?: string }) => {
  const limitations = useLimitations()
  const remove = useDeleteLimitation()
  const [open, setOpen] = useState(false)

  return (
    <SoftSection
      title={title}
      note='Бот предупредит в тренировке.'
    >
      {limitations.data?.length ? (
        <RowGroup>
          {limitations.data.map(l => (
            <Row
              key={l.id}
              title={l.jointName}
              meta={l.endDate ? `до ${formatDate(l.endDate, 'd MMMM')}` : 'до отмены'}
              trail={
                <SoftButton
                  variant='tonal'
                  size='sm'
                  disabled={remove.isPending}
                  onClick={() => remove.mutate(l.id)}
                >
                  Снять
                </SoftButton>
              }
            />
          ))}
        </RowGroup>
      ) : (
        <Tile>
          <Text
            size='sm'
            className='text-sb-ink/55'
          >
            Ограничений нет. Добавь, если что-то болит — бот подскажет замену.
          </Text>
        </Tile>
      )}
      <SoftButton
        variant='tonal'
        onClick={() => setOpen(true)}
      >
        <PlusIcon aria-hidden />
        Добавить ограничение
      </SoftButton>

      <Sheet
        open={open}
        onOpenChange={setOpen}
      >
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Ограничение</SheetTitle>
            {/* Дисклеймер при включении ограничения (frontend-tz, 13.4) */}
            <SheetDescription>Это подсказка для подбора упражнений, она не заменяет врача.</SheetDescription>
          </SheetHeader>
          {open && <LimitationForm onDone={() => setOpen(false)} />}
        </SheetContent>
      </Sheet>
    </SoftSection>
  )
}
