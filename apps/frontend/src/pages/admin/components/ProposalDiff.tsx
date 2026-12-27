import { ArrowRightIcon } from 'lucide-react'

import type { AdminComplaint } from '@sportbot/api/entities/admin'
import { toAssetUrl } from '@/shared/api'
import { MediaTile } from '@/shared/ui/kit/MediaTile'
import { Text } from '@/shared/ui/kit/Typography'

type ProposalDiffProps = {
  changes: AdminComplaint['changes']
  alt: string
}

// Правка пользователя построчно: «было → стало». Картинки — миниатюрами рядом
export const ProposalDiff = ({ changes, alt }: ProposalDiffProps) => (
  <dl className='flex flex-col gap-3'>
    {changes.map(c => (
      <div
        key={c.field}
        className='flex flex-col gap-1'
      >
        <Text
          as='dt'
          size='xs'
          className='text-sb-ink/55'
        >
          {c.title}
        </Text>
        {c.field === 'imagePath' ? (
          <dd className='grid grid-cols-[1fr_auto_1fr] items-center gap-2'>
            <MediaTile
              src={toAssetUrl(c.before) ?? null}
              alt={alt}
              size='cover'
              ratio='square'
            />
            <ArrowRightIcon
              className='text-sb-ink/55 size-4'
              aria-hidden
            />
            <MediaTile
              src={toAssetUrl(c.after) ?? null}
              alt={alt}
              size='cover'
              ratio='square'
            />
          </dd>
        ) : (
          // Шаги и ошибки приходят нумерованными строками — переносы сохраняем
          <dd className='flex flex-col gap-0.5 whitespace-pre-line'>
            <Text
              size='sm'
              className='text-sb-ink/55 line-through decoration-1'
            >
              {c.before ?? '—'}
            </Text>
            <Text size='sm'>{c.after ?? '—'}</Text>
          </dd>
        )}
      </div>
    ))}
  </dl>
)
