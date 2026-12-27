import { type CompositionId, type CompositionProps, COMPOSITIONS } from '@sportbot/render-contract'
import { ChevronRightIcon } from 'lucide-react'

import { buildPath, ROUTES } from '@/shared/config/paths'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text, Title } from '@/shared/ui/kit/Typography'
import { VideoThumb } from '@/widgets/video-preview/VideoThumb'

import { EDITORS } from '../editors'

// Карточка ролика в хабе: как он выглядит (на примере из контракта), что это, и переход к форме
export const CompositionCard = ({ id }: { id: CompositionId }) => {
  const { title, example } = COMPOSITIONS[id]
  return (
    <li>
      <Tile
        to={buildPath(ROUTES.ME_EDITOR_COMPOSITION, { compositionId: id })}
        className='flex flex-col gap-3 p-2'
      >
        <VideoThumb
          compositionId={id}
          props={example as CompositionProps<typeof id>}
          className='rounded-inner'
        />
        <div className='flex items-center gap-3 px-2 pb-2'>
          <div className='flex min-w-0 flex-1 flex-col gap-1'>
            <Title
              as='h3'
              size='md'
            >
              {title}
            </Title>
            <Text
              size='sm'
              className='text-sb-ink/55'
            >
              {EDITORS[id].hint}
            </Text>
          </div>
          <ChevronRightIcon
            className='text-sb-ink/35 size-5 shrink-0'
            aria-hidden
          />
        </div>
      </Tile>
    </li>
  )
}
