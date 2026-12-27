import { StretchHorizontalIcon } from 'lucide-react'

import { Screen } from '@/shared/ui/kit/Screen'
import { SoftEmpty } from '@/shared/ui/kit/SoftEmpty'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'

// На отработавшие мышцы растяжек не нашлось
export const CooldownEmpty = ({ back }: { back: string }) => (
  <Screen
    header={
      <SoftTopBar
        sticky
        backTo={back}
        title='Заминка'
      />
    }
  >
    <SoftEmpty
      icon={StretchHorizontalIcon}
      title='Растяжек под эту тренировку нет'
      description='На мышцы, которые работали, подходящих растяжек нет.'
    />
  </Screen>
)
