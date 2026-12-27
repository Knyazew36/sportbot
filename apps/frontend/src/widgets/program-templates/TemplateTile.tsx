import { addedText, catalogSourceOf, type Program } from '@sportbot/api/entities/program'
import { catalogItemPath } from './catalog-item-path'
import { toAssetUrl } from '@/shared/api'
import { pluralize } from '@front-cmdt/utils/pluralize'
import { WORKOUT_FORMS } from '@/shared/lib/plural-forms'
import { PersonAvatar } from '@/shared/ui/kit/PersonAvatar'
import { RailItem } from '@/shared/ui/kit/Rail'
import { Tag } from '@/shared/ui/kit/Tag'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text, Title } from '@/shared/ui/kit/Typography'

// Плитка горизонтальной ленты: «От сообщества», подборка на экране программ. Автор — сверху: в ленте сообщества
// важно, кто собрал. Только открыть — брать решают на странице программы, посмотрев состав
export const TemplateTile = ({ template: t }: { template: Program }) => (
  <RailItem className='w-60'>
    <Tile
      to={catalogItemPath(t.id, catalogSourceOf(t))}
      className='flex min-w-0 flex-col gap-2.5'
    >
      {t.author && (
        <span className='flex min-w-0 items-center gap-2'>
          <PersonAvatar
            name={t.author.name}
            src={toAssetUrl(t.author.avatarUrl)}
            size='sm'
          />
          <Text
            as='span'
            size='sm'
            className='text-sb-ink/55 truncate'
          >
            {t.author.name}
          </Text>
        </span>
      )}
      <Title
        as='h3'
        size='md'
        className='line-clamp-2'
      >
        {t.name}
      </Title>
      {t.description && (
        <Text
          as='span'
          size='sm'
          className='text-sb-ink/70 line-clamp-3'
        >
          {t.description}
        </Text>
      )}
      <span className='mt-auto flex flex-wrap gap-1.5'>
        {t.tags.slice(0, 3).map(tg => (
          <Tag key={tg.id}>{tg.name}</Tag>
        ))}
      </span>
      <Text
        as='span'
        size='2xs'
        className='text-sb-ink/55'
      >
        {pluralize(t.complexes.length, WORKOUT_FORMS)}
        {t.addedCount > 0 && `, ${addedText(t.addedCount)}`}
      </Text>
    </Tile>
  </RailItem>
)
