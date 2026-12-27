import { zodResolver } from '@hookform/resolvers/zod'
import { CheckIcon, ScaleIcon } from 'lucide-react'
import { useForm } from 'react-hook-form'

import { useState } from 'react'

import {
  type BodyWeightInput,
  bodyWeightSchema,
  type BodyWeightValues,
  type Profile,
  useAddBodyWeight,
  useUpdateProfile,
} from '@sportbot/api/entities/profile'
import { applyFieldErrors } from '@/shared/lib/form'
import { ChoiceGroup, ChoiceTile } from '@/shared/ui/kit/ChoiceTile'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SheetSection } from '@/shared/ui/kit/SheetSection'
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'

import { BodyWeightChart } from './BodyWeightChart'

const WEIGHT_ASK = [
  { value: 'OFF', label: 'Не спрашивать' },
  { value: 'WEEKLY', label: 'Раз в неделю' },
  { value: 'BIWEEKLY', label: 'Раз в две недели' },
  { value: 'MONTHLY', label: 'Раз в месяц' },
]

type Frequency = Profile['weightAskFrequency']

// Частота вопроса: строка с текущим значением, выбор — в шторке
const WeightAsk = ({ profile }: { profile: Profile }) => {
  const update = useUpdateProfile()
  const [open, setOpen] = useState(false)

  return (
    <>
      <RowGroup>
        <Row
          title='Бот спрашивает вес'
          meta={WEIGHT_ASK.find(o => o.value === profile.weightAskFrequency)?.label}
          chevron
          onClick={() => setOpen(true)}
        />
      </RowGroup>
      <Sheet
        open={open}
        onOpenChange={setOpen}
      >
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Бот спрашивает вес</SheetTitle>
          </SheetHeader>
          <SheetSection className='pb-6'>
            <ChoiceGroup aria-label='Как часто бот спрашивает вес'>
              {WEIGHT_ASK.map(o => (
                <ChoiceTile
                  key={o.value}
                  title={o.label}
                  selected={o.value === profile.weightAskFrequency}
                  onSelect={() => {
                    if (o.value !== profile.weightAskFrequency)
                      update.mutate({ weightAskFrequency: o.value as Frequency })
                    setOpen(false)
                  }}
                />
              ))}
            </ChoiceGroup>
          </SheetSection>
        </SheetContent>
      </Sheet>
    </>
  )
}

// Вес тела (frontend-tz, 13.5): запись за сегодня, график по периодам, частота вопроса от бота
export const BodyWeightSection = ({ profile, title }: { profile: Profile; title?: string }) => {
  const add = useAddBodyWeight()
  const last = profile.lastBodyWeight?.toString().replace('.', ',')
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<BodyWeightInput, unknown, BodyWeightValues>({
    resolver: zodResolver(bodyWeightSchema),
    defaultValues: { value: '' },
  })

  return (
    <SoftSection
      title={title}
      aside={last ? `последний ${last} кг` : undefined}
    >
      <form
        className='flex flex-col gap-3'
        onSubmit={handleSubmit(({ value }) =>
          add
            .mutateAsync(value)
            .then(() => reset(undefined, { keepFieldsRef: true }))
            .catch(error => applyFieldErrors(error, setError)),
        )}
      >
        <SoftFieldBox
          label='Вес сегодня'
          error={errors.value?.message}
        >
          <SoftInput
            inputMode='decimal'
            placeholder={last ?? '—'}
            lead={<ScaleIcon aria-hidden />}
            trail='кг'
            {...register('value')}
          />
        </SoftFieldBox>
        <KeyButton
          type='submit'
          icon={CheckIcon}
          disabled={add.isPending}
        >
          Записать
        </KeyButton>
      </form>
      <BodyWeightChart />
      <WeightAsk profile={profile} />
    </SoftSection>
  )
}
