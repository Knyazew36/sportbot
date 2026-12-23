import { router } from 'expo-router'
import { Plus } from 'lucide-react-native'
import { View } from 'react-native'

import { useCreateBlankProgram } from '@/features/create-program/useCreateBlankProgram'
import { ROUTES } from '@/shared/config/routes'
import { Icon } from '@/shared/ui/kit/Icon'
import { Rise } from '@/shared/ui/kit/Reveal'
import { Poster } from '@/shared/ui/kit/Typography'

import { CatalogDoor } from './CatalogDoor'
import { DoorTicket } from './DoorTicket'

type SwitchProgramProps = {
  /** Сколько программ, кроме активной; нет других — билет «Мои программы» не нужен */
  otherCount: number
  hasActive: boolean
}

// Три пути к другой программе — порт pages/programs/components/SwitchProgram.tsx. Заголовок свой:
// ScreenSection подписи не показывает, а без неё билеты непонятны
export const SwitchProgram = ({ otherCount, hasActive }: SwitchProgramProps) => {
  const blank = useCreateBlankProgram()

  return (
    <Rise className='px-gutter mt-12 gap-4'>
      <Poster size='md'>{hasActive ? 'Сменить программу' : 'Выбрать программу'}</Poster>
      <View className='gap-4'>
        {otherCount > 0 && (
          <DoorTicket
            tone='ink'
            mark={otherCount}
            title='Мои программы'
            meta={hasActive ? 'включить другую' : 'включить одну из них'}
            onPress={() => router.push(ROUTES.PROGRAMS_MINE)}
          />
        )}
        <CatalogDoor />
        <DoorTicket
          tone='draft'
          mark={
            <Icon
              as={Plus}
              strokeWidth={2.5}
              className='text-foreground size-8'
            />
          }
          title='Собрать свою'
          meta='с чистого листа'
          disabled={blank.isPending}
          onPress={() => void blank.create().catch(() => undefined)}
        />
      </View>
    </Rise>
  )
}
