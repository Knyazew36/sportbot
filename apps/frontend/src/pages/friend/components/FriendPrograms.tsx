import { pluralize } from '@front-cmdt/utils/pluralize'
import { CheckIcon, ClipboardListIcon, CopyIcon } from 'lucide-react'

import { useState } from 'react'

import { type FriendProfile, useCopyFriendProgram } from '@sportbot/api/entities/social'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { ProgramPreviewSheet } from '@/widgets/program-preview/ProgramPreviewSheet'

// Программы друга с «Себе»: копия ложится в мои программы, состав можно посмотреть в шторке
export const FriendPrograms = ({ friend: f }: { friend: FriendProfile }) => {
  const copy = useCopyFriendProgram()
  const [copied, setCopied] = useState<number[]>([])
  // Программа, чей состав открыт в шторке
  const [preview, setPreview] = useState<number | null>(null)

  // Одна кнопка и в строке, и в шторке: «У тебя» после копирования видно в обоих местах
  const copyButton = (programId: number, size: 'sm' | 'lg') => {
    const isCopied = copied.includes(programId)
    return (
      <SoftButton
        variant={isCopied ? 'outline' : size === 'lg' ? 'primary' : 'tonal'}
        size={size}
        className={size === 'lg' ? 'w-full' : undefined}
        disabled={isCopied || copy.isPending}
        onClick={() => copy.mutate(programId, { onSuccess: () => setCopied(ids => [...ids, programId]) })}
      >
        {isCopied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
        {isCopied ? 'У тебя' : 'Себе'}
      </SoftButton>
    )
  }

  return (
    <>
      {f.programs.length > 0 && (
        <SoftSection
          title='Программы'
          aside='можно забрать себе'
          note={`Копия живёт у тебя в программах с пометкой «от ${f.displayName}». Если друг её обновит — предложим обновить и у тебя.`}
        >
          <RowGroup>
            {f.programs.map(p => (
              <Row
                key={p.id}
                icon={ClipboardListIcon}
                title={p.name}
                meta={[pluralize(p.complexCount, ['тренировка', 'тренировки', 'тренировок']), p.active && 'активная']
                  .filter(Boolean)
                  .join(', ')}
                onClick={() => setPreview(p.id)}
                trail={copyButton(p.id, 'sm')}
              />
            ))}
          </RowGroup>
        </SoftSection>
      )}

      <ProgramPreviewSheet
        program={f.programs.find(p => p.id === preview) ?? null}
        onOpenChange={open => !open && setPreview(null)}
        note={`Копия появится у тебя в программах с пометкой «от ${f.displayName}».`}
        action={preview != null && copyButton(preview, 'lg')}
      />
    </>
  )
}
