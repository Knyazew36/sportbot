import { useState } from 'react'

import { PayStarsForm, type StarsPreset } from '@/features/pay-stars'
import { ROUTES } from '@/shared/config/paths'
import { Screen } from '@/shared/ui/kit/Screen'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'

import { ThanksHero } from './components/ThanksHero'
import { ThanksPanel } from './components/ThanksPanel'

// Суммы — не цены, а поводы из зала: за что хочется сказать спасибо
const PRESETS: StarsPreset[] = [
  { amount: 50, caption: 'за подход' },
  { amount: 100, caption: 'за тренировку' },
  { amount: 250, caption: 'за неделю' },
  { amount: 500, caption: 'за серию' },
]

// «Спасибо» команде звёздами из профиля. После оплаты форма уступает место ответу команды
const SupportPage = () => {
  const [paid, setPaid] = useState<number | null>(null)

  return (
    <Screen
      header={
        <SoftTopBar
          sticky
          backTo={ROUTES.ME}
          title='Спасибо'
        />
      }
      className='gap-6 pt-3'
    >
      <ThanksHero />
      {paid === null ? (
        <div className='px-gutter'>
          <PayStarsForm
            purpose='donation'
            presets={PRESETS}
            onPaid={setPaid}
          />
        </div>
      ) : (
        <ThanksPanel amount={paid} />
      )}
    </Screen>
  )
}

export default SupportPage
