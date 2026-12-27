import type { CatalogScope } from '@sportbot/api/entities/program'
import { SheetSection } from '@/shared/ui/kit/SheetSection'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'

import type { CatalogFilter, CatalogSort } from '../model/use-catalog-filter'

const SCOPE_OPTIONS: { value: CatalogScope; label: string }[] = [
  { value: 'all', label: 'Все' },
  { value: 'templates', label: 'Каталог' },
  { value: 'users', label: 'Пользователей' },
]

const SORT_OPTIONS: { value: CatalogSort; label: string }[] = [
  { value: 'default', label: 'Рекомендуем' },
  { value: 'popular', label: 'Популярные' },
]

// «Ещё» в фильтре каталога: чьи программы и порядок
export const CatalogMoreFilters = ({ filter }: { filter: CatalogFilter }) => (
  <>
    <SheetSection title='Чьи'>
      <SoftTabs
        ariaLabel='Чьи'
        options={SCOPE_OPTIONS}
        value={filter.scope}
        onValueChange={filter.setScope}
        stretch
      />
    </SheetSection>
    <SheetSection title='Сначала'>
      <SoftTabs
        ariaLabel='Сначала'
        options={SORT_OPTIONS}
        value={filter.sort}
        onValueChange={filter.setSort}
        stretch
      />
    </SheetSection>
  </>
)
