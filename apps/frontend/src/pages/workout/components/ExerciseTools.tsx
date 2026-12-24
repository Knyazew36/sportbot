import { BookOpenIcon, RepeatIcon } from 'lucide-react'

import type { WorkoutItem } from '@sportbot/api/entities/workout'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { ButtonLink } from '@/shared/ui/kit/ButtonLink'
import { Rise } from '@/shared/ui/kit/Reveal'
import { Button } from '@/shared/ui/shadcn/animate-ui/components/buttons/button'

type ExerciseToolsProps = {
  item: WorkoutItem
  online: boolean
  onTechnique: () => void
}

// Действия с упражнением одним рядом: всегда на одном месте, одинаково у одиночного упражнения и в суперсете
export const ExerciseTools = ({ item, online, onTechnique }: ExerciseToolsProps) => (
  <Rise className='grid grid-cols-2 gap-3'>
    <Button
      variant='outline'
      size='sm'
      onClick={onTechnique}
    >
      <BookOpenIcon className='size-3.5' />
      Техника
    </Button>
    {/* Аналоги и замена — только с сервера: без сети ссылка гасится, чтобы не вести на вечную загрузку */}
    <ButtonLink
      to={buildPath(ROUTES.WORKOUT_REPLACE, { itemId: item.id })}
      // Упражнение нагружает зону с ограничением — замена подсвечена, отдельной кнопки-предупреждения нет
      variant={item.limitedZones.length > 0 ? 'alert' : 'outline'}
      size='sm'
      className={online ? undefined : 'pointer-events-none opacity-50'}
      aria-disabled={!online}
      tabIndex={online ? undefined : -1}
    >
      <RepeatIcon className='size-3.5' />
      {online ? 'Заменить' : 'Нужна сеть'}
    </ButtonLink>
  </Rise>
)
