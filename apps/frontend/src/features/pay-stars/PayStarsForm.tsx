import { zodResolver } from '@hookform/resolvers/zod'
import { StarIcon } from 'lucide-react'
import { useForm } from 'react-hook-form'

import { type StarsAmountInput, starsAmountSchema, type StarsAmountValues } from '@sportbot/api/entities/stars'
import type { StarPaymentPurpose } from '@sportbot/api/generated/model'
import { canPayStars } from '@/shared/miniapp'
import { ChoiceGroup } from '@/shared/ui/kit/ChoiceTile'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField'

import { StarsPresetTile } from './StarsPresetTile'
import { usePayStars } from './usePayStars'

export type StarsPreset = { amount: number; caption?: string }

const DEFAULT_PRESETS: StarsPreset[] = [{ amount: 50 }, { amount: 100 }, { amount: 250 }, { amount: 500 }]

type PayStarsFormProps = {
  purpose: StarPaymentPurpose
  /** Готовые суммы; caption — повод под числом */
  presets?: StarsPreset[]
  /** Текст кнопки перед суммой: «Спасибо, 100» */
  actionLabel?: string
  /** Звёзды списаны — потребитель показывает благодарность или открывает купленное */
  onPaid: (amount: number) => void
}

// Выбор суммы и оплата звёздами под любое назначение. Пресет кладёт число в то же поле, что и ручной ввод,
// поэтому сумма одна и проверяется одной схемой. Вне Telegram звёзд нет — форма не рисуется
export const PayStarsForm = ({ purpose, presets = DEFAULT_PRESETS, actionLabel = 'Спасибо', onPaid }: PayStarsFormProps) => {
  const pay = usePayStars(purpose)
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<StarsAmountInput, unknown, StarsAmountValues>({
    resolver: zodResolver(starsAmountSchema),
    defaultValues: { amount: String((presets[1] ?? presets[0])?.amount ?? '') },
  })
  const amount = watch('amount')

  if (!canPayStars()) return null

  return (
    <form
      className='flex flex-col gap-4'
      onSubmit={handleSubmit(({ amount }) =>
        pay.mutateAsync(amount).then(status => {
          if (status === 'paid') onPaid(amount)
        }),
      )}
    >
      <ChoiceGroup
        aria-label='Готовые суммы'
        columns={2}
      >
        {presets.map(({ amount: preset, caption }) => (
          <StarsPresetTile
            key={preset}
            amount={preset}
            caption={caption}
            selected={amount === String(preset)}
            onSelect={() => setValue('amount', String(preset), { shouldValidate: true })}
          />
        ))}
      </ChoiceGroup>
      <SoftFieldBox
        label='Своя сумма, звёзд'
        error={errors.amount?.message}
      >
        <SoftInput
          inputMode='numeric'
          placeholder='—'
          lead={<StarIcon aria-hidden />}
          {...register('amount')}
        />
      </SoftFieldBox>
      <KeyButton
        type='submit'
        icon={StarIcon}
        disabled={pay.isPending}
      >
        {actionLabel}
        {/^\d+$/.test(amount.trim()) && `, ${amount.trim()}`}
      </KeyButton>
    </form>
  )
}
