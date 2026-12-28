import { BookOpenIcon, RepeatIcon, WifiOffIcon } from 'lucide-react'

import type { WorkoutItem } from '@sportbot/api/entities/workout'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { cn } from '@/shared/lib/utils'
import { Rise } from '@/shared/ui/kit/Reveal'
import { SoftButton, SoftLink } from '@/shared/ui/kit/SoftButton'

type ExerciseToolsProps = {
  item: WorkoutItem
  online: boolean
  onTechnique: () => void
}

// Действия с упражнением одним рядом: всегда на одном месте, одинаково у одиночного упражнения и в суперсете
export const ExerciseTools = ({ item, online, onTechnique }: ExerciseToolsProps) => (
  <Rise className='grid grid-cols-2 gap-2'>
    <SoftButton onClick={onTechnique}>
      <BookOpenIcon aria-hidden />
      Техника
    </SoftButton>
    {/* Аналоги и замена — только с сервера: без сети ссылка гасится, чтобы не вести на вечную загрузку */}
    <SoftLink
      to={buildPath(ROUTES.WORKOUT_REPLACE, { itemId: item.id })}
      className={cn(
        // Упражнение нагружает зону с ограничением — замена подсвечена, отдельной кнопки-предупреждения нет
        item.limitedZones.length > 0 && 'border-sb-blue text-sb-blue',
        !online && 'pointer-events-none opacity-50',
      )}
      aria-disabled={!online}
      tabIndex={online ? undefined : -1}
    >
      {online ? <RepeatIcon aria-hidden /> : <WifiOffIcon aria-label='Нет сети' />}
      Заменить
    </SoftLink>
  </Rise>
)
