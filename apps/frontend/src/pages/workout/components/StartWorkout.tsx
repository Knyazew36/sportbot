import { errorCatch } from '@front-cmdt/utils/error-catch'
import { ROUTES } from '@/shared/config/paths'
import { PageLoader } from '@/shared/ui/kit/PageLoader'
import { Screen } from '@/shared/ui/kit/Screen'
import { ScreenState } from '@/shared/ui/kit/ScreenState'
import { SoftLink } from '@/shared/ui/kit/SoftButton'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'

import { useStartWorkout } from '../model/use-start-workout'
import { EmptyComplex } from './EmptyComplex'

/** Начать тренировку, если её ещё нет: «Начать» с «Сегодня» ведёт сюда с complexId */
export const StartWorkout = ({ complexId }: { complexId?: number }) => {
  const { start, empty } = useStartWorkout(complexId)

  if (empty) return <EmptyComplex {...empty} />

  // Старт создаёт тренировку на сервере: без сети мутация стоит на паузе и сама уйдёт, когда сеть появится
  if (start.isPaused)
    return (
      <Screen
        header={
          <SoftTopBar
            sticky
            backTo={ROUTES.TODAY}
            title='Тренировка'
          />
        }
        className='px-gutter'
      >
        <ScreenState
          state='error'
          title='Нет сети'
          description='Начнём тренировку, как только появится связь. Экран можно не закрывать.'
        />
      </Screen>
    )

  // Сбой сети ставит старт на паузу (выше), так что здесь отказ сервера по делу — не «нет связи»
  if (start.isError)
    return (
      <Screen
        header={
          <SoftTopBar
            sticky
            backTo={ROUTES.TODAY}
            title='Тренировка'
          />
        }
        className='px-gutter'
      >
        <ScreenState
          state='empty'
          title='Не получилось начать'
          description={String(errorCatch(start.error) || 'Проверь, что в активной программе есть тренировка с упражнениями.')}
          action={
            <SoftLink
              to={ROUTES.TODAY}
              variant='tonal'
              size='lg'
            >
              На «Сегодня»
            </SoftLink>
          }
        />
      </Screen>
    )
  return <PageLoader />
}
