import { PauseIcon } from 'lucide-react'

import type { FriendProfile } from '@sportbot/api/entities/social'
import { toAssetUrl } from '@/shared/api'
import { formatDate } from '@/shared/lib/format'
import { PersonAvatar } from '@/shared/ui/kit/PersonAvatar'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text, Title } from '@/shared/ui/kit/Typography'

// Имя друга; пауза — только статусом, без причин (frontend-tz, 13.6)
export const FriendHero = ({ friend: f }: { friend: FriendProfile }) => (
  <div className='px-gutter'>
    <Tile className='flex items-center gap-4'>
      <PersonAvatar
        name={f.displayName}
        src={toAssetUrl(f.avatarUrl)}
        size='lg'
      />
      <div className='flex min-w-0 flex-col gap-2'>
        <Title
          as='h2'
          size='xl'
        >
          {f.displayName}
        </Title>
        {f.paused && (
          <Text
            size='sm'
            className='text-sb-ink/55 flex items-center gap-1.5'
          >
            <PauseIcon
              className='size-4 shrink-0'
              aria-hidden
            />
            на паузе {f.pauseEndDate ? `до ${formatDate(f.pauseEndDate, 'd MMMM')}` : 'до отмены'}
          </Text>
        )}
      </div>
    </Tile>
  </div>
)
