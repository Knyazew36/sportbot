import { RepeatIcon } from 'lucide-react'

import { Banner } from '@/shared/ui/kit/Banner'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { SheetSection } from '@/shared/ui/kit/SheetSection'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'

export type ReplaceChoice = { id: number; name: string; draft?: boolean }

type ReplaceChoiceSheetProps = {
  choice: ReplaceChoice | null
  onClose: () => void
  /** Название упражнения, которое заменяем */
  itemName?: string
  complexName?: string
  /** Тренировка из комплекса программы — тогда доступна замена насовсем */
  canReplaceInComplex: boolean
  pending: boolean
  onApply: (inComplex: boolean) => void
}

// Выбор, как заменить: только на эту тренировку или насовсем в комплексе
export const ReplaceChoiceSheet = ({
  choice,
  onClose,
  itemName,
  complexName,
  canReplaceInComplex,
  pending,
  onApply,
}: ReplaceChoiceSheetProps) => (
  <Sheet
    open={choice != null}
    onOpenChange={open => {
      if (!open) onClose()
    }}
  >
    <SheetContent>
      <SheetHeader>
        <SheetTitle>Заменить на «{choice?.name}»</SheetTitle>
        <SheetDescription>
          Только на эту тренировку или насовсем — в «{complexName}» вместо «{itemName}».
        </SheetDescription>
      </SheetHeader>
      <SheetSection className='gap-2 pb-6'>
        {choice?.draft && (
          <Banner>Черновик ушёл администратору на проверку — пока с пометкой «не проверено». Бот напишет исход.</Banner>
        )}
        <KeyButton flat
          tone='blue'
          icon={RepeatIcon}
          disabled={pending}
          onClick={() => onApply(false)}
        >
          Только сегодня
        </KeyButton>
        <SoftButton
          size='lg'
          className='w-full'
          disabled={pending || !canReplaceInComplex}
          onClick={() => onApply(true)}
        >
          Заменить насовсем
        </SoftButton>
      </SheetSection>
    </SheetContent>
  </Sheet>
)
