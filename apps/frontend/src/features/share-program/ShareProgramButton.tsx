import { Share2Icon } from 'lucide-react'

import { useShareProgram } from '@sportbot/api/entities/program'
import { notifySuccess } from '@/shared/lib/notify'
import { shareLink } from '@/shared/miniapp'
import { SoftButton } from '@/shared/ui/kit/SoftButton'

type ShareProgramButtonProps = {
  programId: number
  size?: 'md' | 'lg'
  variant?: 'primary' | 'outline'
  /** Короткая подпись, где рядом уже сказано, что делимся программой */
  label?: string
  className?: string
}

const LABEL = 'Поделиться с другом'

// Ссылка ведёт только на программу: открывший видит состав и забирает копию себе, дружба не нужна
export const ShareProgramButton = ({
  programId,
  size,
  variant = 'primary',
  label = LABEL,
  className,
}: ShareProgramButtonProps) => {
  const share = useShareProgram()
  return (
    <SoftButton
      variant={variant}
      size={size}
      className={className}
      disabled={share.isPending}
      onClick={() =>
        share.mutate(programId, {
          onSuccess: async link => {
            // Где штатного «Поделиться» нет, ссылка копируется — об этом стоит сказать
            if ((await shareLink(link.url, link.text)) === 'copied') notifySuccess('Ссылка скопирована')()
          },
        })
      }
    >
      <Share2Icon aria-hidden />
      {label}
    </SoftButton>
  )
}
