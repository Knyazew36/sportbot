import { pluralize } from '@front-cmdt/utils/pluralize'

import type { Program } from '@sportbot/api/entities/program'
import { PROGRAM_FORMS } from '@/shared/lib/plural-forms'
import { TemplateCard } from '@/widgets/program-templates/TemplateCard'

import type { CatalogSort } from '../model/use-catalog-filter'
import { CatalogHeading } from './CatalogHeading'

type CatalogResultsProps = {
  list: Program[]
  sort: CatalogSort
}

// С фильтром — один список результатов вместо полок витрины
export const CatalogResults = ({ list, sort }: CatalogResultsProps) => (
  <section className='flex min-w-0 flex-col gap-3'>
    <CatalogHeading
      title={sort === 'popular' ? 'Рейтинг' : 'Нашлось'}
      aside={pluralize(list.length, PROGRAM_FORMS)}
    />
    <div className='px-gutter flex flex-col gap-2.5'>
      {list.map(t => (
        <TemplateCard
          key={t.id}
          template={t}
        />
      ))}
    </div>
  </section>
)
