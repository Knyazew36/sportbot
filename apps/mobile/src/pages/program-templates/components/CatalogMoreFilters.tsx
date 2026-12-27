import { SheetSection } from '@/shared/ui/kit/SheetSection';
import { SoftTabs } from '@/shared/ui/kit/SoftTabs';

import { SCOPE_OPTIONS, SORT_OPTIONS } from '../model/constants';
import type { CatalogFilter } from '../model/use-catalog-filter';

// «Ещё» в фильтре каталога: чьи программы и порядок
export const CatalogMoreFilters = ({ filter }: { filter: CatalogFilter }) => (
  <>
    <SheetSection title="Чьи">
      <SoftTabs ariaLabel="Чьи" options={SCOPE_OPTIONS} value={filter.scope} onValueChange={filter.setScope} stretch />
    </SheetSection>
    <SheetSection title="Сначала">
      <SoftTabs ariaLabel="Сначала" options={SORT_OPTIONS} value={filter.sort} onValueChange={filter.setSort} stretch />
    </SheetSection>
  </>
);
