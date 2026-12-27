import { Share2Icon } from 'lucide-react'

import { useShareWorkout } from '@sportbot/api/entities/workout'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Button, type ButtonProps } from '@/shared/ui/shadcn/animate-ui/components/buttons/button'
import { Spinner } from '@/shared/ui/shadcn/spinner'

type ShareWorkoutButtonProps = {
  workoutId: number
  size?: ButtonProps['size']
  className?: string
  /** Квадратная кнопка без подписи: в тесном футере */
  iconOnly?: boolean
  /** Кнопка мягкой системы — на переделанных экранах */
  soft?: boolean
}

// Карточку присылает бот: её можно переслать в любой чат, а кнопка в ней откроет страницу результата
export const ShareWorkoutButton = ({ workoutId, size, className, iconOnly, soft }: ShareWorkoutButtonProps) => {
  const share = useShareWorkout()
  const content = (
    <>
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
    </>
  )
  const props = {
    className,
    'aria-label': 'Поделиться',
    disabled: share.isPending,
    onClick: () => share.mutate(workoutId),
  }

  return soft ? (
    <SoftButton
      variant='primary'
      size={iconOnly ? 'icon' : 'lg'}
      {...props}
    >
      {content}
    </SoftButton>
  ) : (
    <Button
      variant='share'
      size={iconOnly ? 'icon-lg' : size}
      {...props}
    >
      {content}
    </Button>
  )
}
