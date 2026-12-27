import { addedText, catalogSourceOf, type Program } from '@sportbot/api/entities/program';

import { cn } from '@/shared/lib/utils';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { Title } from '@/shared/ui/kit/Typography';
import { catalogItemPath } from '@/widgets/program-templates/catalog-item-path';

type PopularChartProps = { list: Program[]; onShowAll: () => void };

// Рейтинг — первым: социальное доказательство раньше фильтров, новичку проще начать с того, что уже взяли другие
export const PopularChart = ({ list, onShowAll }: PopularChartProps) => (
  <RowGroup title="Берут чаще всего" className="px-gutter">
    {list.map((t, i) => (
      <Row
        key={t.id}
        to={catalogItemPath(t.id, catalogSourceOf(t))}
        lead={
          <Title size="lg" className={cn('tabular-nums', i === 0 ? 'text-sb-blue' : 'text-sb-ink/35')}>
            {i + 1}
          </Title>
        }
        title={t.name}
        meta={[addedText(t.addedCount), t.author?.name].filter(Boolean).join(', ')}
      />
    ))}
    <Row title="Весь рейтинг" onPress={onShowAll} />
  </RowGroup>
);
