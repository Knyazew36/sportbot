import { type CatalogKind, useSimilar } from '@sportbot/api/entities/catalog'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { useDebouncedValue } from '@/shared/lib/hooks/use-debounced-value'
import { RowGroup } from '@/shared/ui/kit/RowGroup'
import { Text } from '@/shared/ui/kit/Typography'

import { CatalogRow } from './CatalogRow'
import { FieldSection } from './FieldSection'

// «Возможно, ты искал…»: похожие записи справочника, чтобы не плодить дубли (business-tz, 5.5)
// onPick — мастер открыт из замены: похожее из справочника сразу ставим на замену, а не открываем карточку
export const SimilarEntries = ({
  kind,
  name,
  onPick,
  hint = 'Не то? Жми «Дальше» — создадим своё.',
}: {
  kind: CatalogKind
  name: string
  onPick?: (entry: { id: number; name: string }) => void
  /** Что делать, если похожее не подошло */
  hint?: string
}) => {
  const similar = useSimilar(kind, useDebouncedValue(name.trim(), 400))
  if (!similar.data?.length) return null
  return (
    <FieldSection
      title='Возможно, ты искал…'
      hint='уже есть в справочнике'
    >
      <RowGroup>
        {similar.data.map(m => (
          <CatalogRow
            key={m.id}
            name={m.name}
            imageUrl={null}
            meta={kind === 'exercise' ? 'упражнение справочника' : 'растяжка справочника'}
            onClick={onPick && (() => onPick({ id: m.id, name: m.name }))}
            to={
              onPick
                ? undefined
                : kind === 'exercise'
                  ? buildPath(ROUTES.EXERCISE, { exerciseId: m.id })
                  : buildPath(ROUTES.STRETCH, { stretchId: m.id })
            }
          />
        ))}
      </RowGroup>
      <Text
        size='xs'
        className='text-sb-ink/55 px-1'
      >
        {hint}
      </Text>
    </FieldSection>
  )
}
