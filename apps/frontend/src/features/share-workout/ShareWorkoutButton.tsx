import { Share2Icon } from 'lucide-react'

import { useShareWorkout } from '@sportbot/api/entities/workout'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Spinner } from '@/shared/ui/shadcn/spinner'

type ShareWorkoutButtonProps = {
  workoutId: number
  className?: string
  /** Квадратная кнопка без подписи: в тесном футере */
  iconOnly?: boolean
}

// Карточку присылает бот: её можно переслать в любой чат, а кнопка в ней откроет страницу результата
export const ShareWorkoutButton = ({ workoutId, className, iconOnly }: ShareWorkoutButtonProps) => {
  const share = useShareWorkout()

  return (
    <SoftButton
      variant='primary'
      size={iconOnly ? 'icon' : 'lg'}
      className={className}
      aria-label='Поделиться'
      disabled={share.isPending}
      onClick={() => share.mutate(workoutId)}
    >
      {/* Картинку сервер рисует несколько секунд — без спиннера кажется, что нажатие не сработало */}
      {share.isPending ? (
        <Spinner className='size-5' />
      ) : (
        <Share2Icon
          className='size-5'
          strokeWidth={2.5}
        />
      )}
      {iconOnly ? null : share.isPending ? 'Готовим карточку…' : 'Поделиться'}
    </SoftButton>
  )
}
