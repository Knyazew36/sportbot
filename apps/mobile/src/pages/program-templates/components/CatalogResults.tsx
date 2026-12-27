import { View } from 'react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import type { Program } from '@sportbot/api/entities/program';

import { PROGRAM_FORMS } from '@/shared/lib/plural-forms';
import { TemplateCard } from '@/widgets/program-templates/TemplateCard';

import type { CatalogSort } from '../model/use-catalog-filter';
import { SectionHeading } from './SectionHeading';

type CatalogResultsProps = {
  list: Program[];
  sort: CatalogSort;
};

// С фильтром — один список результатов вместо полок витрины
export const CatalogResults = ({ list, sort }: CatalogResultsProps) => (
  <View className="gap-3">
    <SectionHeading title={sort === 'popular' ? 'Рейтинг' : 'Нашлось'} aside={pluralize(list.length, PROGRAM_FORMS)} />
    <View className="px-gutter gap-2.5">
      {list.map((t) => (
        <TemplateCard key={t.id} template={t} />
      ))}
    </View>
  </View>
);
