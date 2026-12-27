import { PlusIcon } from 'lucide-react'

import { useState } from 'react'

import { type AdminCatalogKind, useAdminCatalog } from '@sportbot/api/entities/admin'
import { toAssetUrl } from '@/shared/api'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { useDebouncedValue } from '@/shared/lib/hooks/use-debounced-value'
import { LoadMore } from '@/shared/ui/kit/LoadMore'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Rise } from '@/shared/ui/kit/Reveal'
import { RowGroup } from '@/shared/ui/kit/RowGroup'
import { SearchField } from '@/shared/ui/kit/SearchField'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'
import { Tag } from '@/shared/ui/kit/Tag'
import { Text } from '@/shared/ui/kit/Typography'
import { CatalogRow } from '@/widgets/catalog/CatalogRow'
import { ExerciseCreateSheet } from '@/widgets/catalog/ExerciseCreateSheet'
import { StretchCreateSheet } from '@/widgets/catalog/StretchCreateSheet'

import { type Gap, GAPS, KINDS } from '../lib/catalog-filters'

export const CatalogTab = () => {
  const [kind, setKind] = useState<AdminCatalogKind>('exercise')
  const [gap, setGap] = useState<Gap>('all')
  const [query, setQuery] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const search = useDebouncedValue(query.trim())
  const catalog = useAdminCatalog(kind, {
    search: search || undefined,
    filter_noImage: gap === 'no-image' || undefined,
    filter_noMuscles: gap === 'no-muscles' || undefined,
    filter_userMade: gap === 'user-published' || undefined,
    filter_status: gap === 'user-published' ? 'CATALOG' : gap === 'private' ? 'DRAFT' : undefined,
  })

  return (
    <>
      <Rise className='px-gutter flex flex-col gap-3'>
        <SoftTabs
          ariaLabel='Вид записей'
          options={KINDS}
          value={kind}
          onValueChange={setKind}
          stretch
        />
        <SearchField
          value={query}
          onValueChange={setQuery}
          placeholder='Название записи'
        />
        <SoftTabs
          ariaLabel='Чего не хватает'
          options={GAPS}
          value={gap}
          onValueChange={setGap}
          size='sm'
        />
      </Rise>

      <Rise className='px-gutter flex flex-col gap-3'>
        <div className='flex items-center justify-between gap-3'>
          <Text
            size='xs'
            className='text-sb-ink/55 px-2'
          >
            Найдено: {catalog.data?.pages[0]?.meta?.total ?? '—'}
          </Text>
          <SoftButton
            variant='primary'
            onClick={() => setCreateOpen(true)}
          >
            <PlusIcon aria-hidden />
            Создать
          </SoftButton>
        </div>
        <QueryScreen
          query={catalog}
          className=''
          isEmpty={data => !data.pages[0]?.items?.length}
          empty={{
            title: 'Таких записей нет',
            description: gap === 'all' ? 'Попробуй другое название.' : 'Все записи заполнены — хороший знак.',
          }}
        >
          {data => (
            <RowGroup>
              {data.pages
                .flatMap(page => page.items ?? [])
                .map(x => (
                  <CatalogRow
                    key={x.id}
                    name={x.name}
                    imageUrl={toAssetUrl(x.imageUrl) ?? null}
                    meta={[x.muscleCount ? `мышц: ${x.muscleCount}` : 'мышцы не указаны', x.code]
                      .filter(Boolean)
                      .join(', ')}
                    draft={x.status === 'DRAFT'}
                    to={buildPath(ROUTES.ADMIN_CATALOG_ITEM, { kind, itemId: x.id })}
                  >
                    {!x.imageUrl && (
                      <Tag tone='danger'>без картинки</Tag>
                    )}
                  </CatalogRow>
                ))}
            </RowGroup>
          )}
        </QueryScreen>
        <LoadMore query={catalog} />
      </Rise>
      {/* Те же шторки, что в справочнике, но из админки запись сразу попадает в справочник */}
      <ExerciseCreateSheet
        open={createOpen && kind === 'exercise'}
        onOpenChange={setCreateOpen}
        direct
      />
      <StretchCreateSheet
        open={createOpen && kind === 'stretch'}
        onOpenChange={setCreateOpen}
        direct
      />
    </>
  )
}
