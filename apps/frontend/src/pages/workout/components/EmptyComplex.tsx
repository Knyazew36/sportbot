import { PlusIcon } from 'lucide-react'

import { buildPath, ROUTES } from '@/shared/config/paths'
import { KeyLink } from '@/shared/ui/kit/KeyButton'
import { Screen } from '@/shared/ui/kit/Screen'
import { ScreenState } from '@/shared/ui/kit/ScreenState'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'

type EmptyComplexProps = {
  programId: number
  complexId: number
  title: string
}

// Нажали «Начать», а в комплексе пусто: тренировку не создаём, зовём наполнить комплекс
export const EmptyComplex = ({ programId, complexId, title }: EmptyComplexProps) => (
  <Screen
    header={
      <SoftTopBar
        sticky
        backTo={ROUTES.TODAY}
        title={title}
      />
    }
    className='px-gutter'
  >
    <ScreenState
      state='empty'
      title='В тренировке нет упражнений'
      description='Добавь упражнения — и можно начинать.'
      action={
        <KeyLink flat
          to={buildPath(ROUTES.PROGRAM_ADD_EXERCISE, { programId, complexId })}
          tone='blue'
          icon={PlusIcon}
        >
          Добавить упражнения
        </KeyLink>
      }
    />
  </Screen>
)
