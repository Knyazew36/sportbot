import { WifiOffIcon } from 'lucide-react'

import { pluralize } from '@front-cmdt/utils/pluralize'

import { useState } from 'react'

import { EXERCISE_OF_FORMS } from '@/shared/lib/plural-forms'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/ui/shadcn/alert-dialog'

type LeaveState = {
  /** Сделанных упражнений; ноль — засчитывать нечего, вместо завершения отмена */
  doneCount: number
  total: number
  /** Сколько упражнений не доведено до плана */
  unfinished: number
  /** Идёт подход: при завершении он пропадёт */
  setRunning: boolean
}

type LeaveDialogProps = LeaveState & {
  open: boolean
  online: boolean
  onClose: () => void
  /** Уйти на «Сегодня», тренировка продолжается */
  onMinimize: () => void
  onFinish: () => void
  onDiscard: () => Promise<unknown>
}

/** Что сказать про тренировку, с которой уходят */
const describe = ({ doneCount, total, unfinished, setRunning }: LeaveState) =>
  [
    doneCount
      ? `Сделано ${doneCount} из ${pluralize(total, EXERCISE_OF_FORMS)}.`
      : 'Пока не сделано ни одного упражнения — засчитывать нечего. Очередь тренировок не сдвинется.',
    doneCount && unfinished ? 'Не все подходы сделаны.' : null,
    setRunning ? 'Текущий подход не записан.' : null,
    'Если свернуть, время продолжит идти, а вернуться можно с «Сегодня».',
  ]
    .filter(Boolean)
    .join(' ')

// Уход с идущей тренировки: «Назад», свайп и «Завершить» в шапке. Случайное «Назад» ничего не теряет
export const LeaveDialog = ({ open, online, onClose, onMinimize, onFinish, onDiscard, ...state }: LeaveDialogProps) => {
  const [pending, setPending] = useState(false)

  const discard = () => {
    setPending(true)
    onDiscard()
      // Текст ошибки показывает общий тост мутации, окно остаётся открытым
      .catch(() => undefined)
      .finally(() => setPending(false))
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={next => !next && onClose()}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{state.doneCount ? 'Завершить тренировку?' : 'Отменить тренировку?'}</AlertDialogTitle>
          <AlertDialogDescription>{describe(state)}</AlertDialogDescription>
        </AlertDialogHeader>
        {/* Три длинные подписи в ряд не влезают — колонкой на любой ширине */}
        <AlertDialogFooter className='sm:flex-col-reverse'>
          <AlertDialogCancel>Продолжить</AlertDialogCancel>
          <AlertDialogAction
            variant='outline'
            disabled={pending}
            onClick={onMinimize}
          >
            Свернуть
          </AlertDialogAction>
          {state.doneCount ? (
            <AlertDialogAction
              variant='success'
              onClick={onFinish}
            >
              Завершить
            </AlertDialogAction>
          ) : (
            <AlertDialogAction
              variant='destructive'
              // Отмена удаляет тренировку на сервере — без сети её не сделать
              disabled={pending || !online}
              onClick={discard}
            >
              {!online && <WifiOffIcon aria-label='Нет сети' />}
              Отменить тренировку
            </AlertDialogAction>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
