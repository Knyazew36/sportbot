import { useFriends } from '@sportbot/api/entities/social'
import { useMuscleLoad } from '@sportbot/api/entities/stats'
import { toAssetUrl } from '@/shared/api'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { cn } from '@/shared/lib/utils'
import { PersonAvatar } from '@/shared/ui/kit/PersonAvatar'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text, Title } from '@/shared/ui/kit/Typography'

import { capitalize } from '../model/day-summary'

const AVATARS = 3
const MUSCLES = 2
const TILE = 'flex min-h-[132px] min-w-0 flex-col justify-between gap-3'

// Подсказки тише карточки дня: забытые мышцы и друзья. Нечего сказать — плитки нет
export const ContextTiles = () => {
  const load = useMuscleLoad(2)
  const friends = useFriends()

  const forgotten = load.data?.filter(m => m.forgotten).map(m => m.name.toLowerCase()) ?? []
  const trained = friends.data?.filter(f => f.trainedToday) ?? []
  const [first] = trained
  if (!forgotten.length && !first) return null

  const rest = forgotten.length - MUSCLES
  // Одна плитка — на всю ширину: половина с пустым соседом выглядит как поломка
  const span = cn(TILE, !(forgotten.length && first) && 'col-span-2')

  return (
    <section className='grid grid-cols-2 gap-2.5 px-3'>
      {forgotten.length > 0 && (
        <Tile
          to={`${ROUTES.STATS}?tab=muscles`}
          className={span}
        >
          <Text
            as='span'
            size='xs'
            className='text-sb-ink/55'
          >
            Давно не было
          </Text>
          <span className='flex flex-col gap-0.5'>
            <Title
              as='span'
              size='lg'
            >
              {capitalize(forgotten.slice(0, MUSCLES).join(', '))}
              {rest > 0 && ` и ещё ${rest}`}
            </Title>
            <Text
              as='span'
              size='xs'
              className='text-sb-ink/55'
            >
              2 недели без нагрузки
            </Text>
          </span>
        </Tile>
      )}
      {first && (
        <Tile
          to={buildPath(ROUTES.ME_SECTION, { section: 'friends' })}
          className={span}
        >
          <span className='flex -space-x-2'>
            {trained.slice(0, AVATARS).map(f => (
              <PersonAvatar
                key={f.id}
                name={f.displayName}
                src={toAssetUrl(f.avatarUrl)}
                size='sm'
                className='ring-sb-sheet ring-2'
              />
            ))}
          </span>
          <Text
            as='span'
            size='sm'
            className='font-medium wrap-break-word'
          >
            {trained.length > 1
              ? `${first.displayName} и ещё ${trained.length - 1} уже потренировались`
              : `${first.displayName} сегодня с тренировкой`}
          </Text>
        </Tile>
      )}
    </section>
  )
}
