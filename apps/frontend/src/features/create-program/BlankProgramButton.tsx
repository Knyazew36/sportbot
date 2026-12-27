import { ArrowRightIcon } from 'lucide-react'

import { useCreateBlankProgram } from '@/features/create-program/useCreateBlankProgram'
import { SoftButton } from '@/shared/ui/kit/SoftButton'

// Ничего не подошло — собрать программу с нуля
export const BlankProgramButton = () => {
  const blank = useCreateBlankProgram()
  return (
    <SoftButton
      variant='primary'
      disabled={blank.isPending}
      onClick={() => void blank.create()}
    >
      Собрать свою
      <ArrowRightIcon aria-hidden />
    </SoftButton>
  )
}
