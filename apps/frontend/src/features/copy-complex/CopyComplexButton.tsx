import { CopyPlusIcon } from 'lucide-react'

import { useState } from 'react'

import { useCopyComplex, usePrograms } from '@sportbot/api/entities/program'
import { SoftButton } from '@/shared/ui/kit/SoftButton'

import { CopyTargetSheet } from './CopyTargetSheet'

type CopyComplexButtonProps = {
  complexId: number
  /** Программа открыта по ссылке «Поделиться» — сервер пускает к ней только с токеном */
  shareToken?: string
  /** После успешной копии — например, закрыть шторку */
  onDone?: () => void
}

// Одна тренировка чужой (или своей) программы — в конец выбранной своей программы.
// Программа одна — копируем сразу; несколько — выбор в шторке поверх
export const CopyComplexButton = ({ complexId, shareToken, onDone }: CopyComplexButtonProps) => {
  const copy = useCopyComplex()
  const programs = usePrograms()
  const [choosing, setChoosing] = useState(false)
  const list = programs.data ?? []

  const copyTo = (programId?: number) =>
    copy.mutate(
      { complexId, shareToken, programId },
      {
        onSuccess: () => {
          setChoosing(false)
          onDone?.()
        },
      },
    )

  return (
    <>
      <SoftButton
        variant='primary'
        size='lg'
        className='w-full'
        disabled={copy.isPending || programs.isPending}
        // Одна программа (или ни одной — сервер подскажет) — выбирать не из чего
        onClick={() => (list.length > 1 ? setChoosing(true) : copyTo(list[0]?.id))}
      >
        <CopyPlusIcon aria-hidden />
        Скопировать к себе
      </SoftButton>
      <CopyTargetSheet
        open={choosing}
        onOpenChange={setChoosing}
        programs={list}
        pending={copy.isPending}
        onPick={copyTo}
      />
    </>
  )
}
