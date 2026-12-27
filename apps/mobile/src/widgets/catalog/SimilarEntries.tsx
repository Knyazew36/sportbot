import { type CatalogKind, useSimilar } from '@sportbot/api/entities/catalog';
import { useDebouncedValue } from '@/shared/lib/hooks/use-debounced-value';
import { RowGroup } from '@/shared/ui/kit/RowGroup';
import { Text } from '@/shared/ui/kit/Typography';

import { CatalogRow } from './CatalogRow';
import { FieldSection } from './FieldSection';

type SimilarEntriesProps = {
  kind: CatalogKind;
  name: string;
  /** Похожее подошло: замена ставит его сразу, справочник открывает карточку */
  onPick: (entry: { id: number; name: string }) => void;
  /** Что делать, если похожее не подошло */
  hint?: string;
};

// «Возможно, ты искал…» — порт widgets/catalog/SimilarEntries.tsx: похожие записи, чтобы не плодить дубли
export const SimilarEntries = ({ kind, name, onPick, hint = 'Не то? Жми «Дальше» — создадим своё.' }: SimilarEntriesProps) => {
  const similar = useSimilar(kind, useDebouncedValue(name.trim(), 400));
  if (!similar.data?.length) return null;
  return (
    <FieldSection title="Возможно, ты искал…" hint="уже есть в справочнике">
      <RowGroup>
        {similar.data.map((m) => (
          <CatalogRow
            key={m.id}
            name={m.name}
            imageUrl={null}
            meta={kind === 'exercise' ? 'упражнение справочника' : 'растяжка справочника'}
            onPress={() => onPick({ id: m.id, name: m.name })}
          />
        ))}
      </RowGroup>
      <Text size="xs" className="px-1 text-sb-ink/55">
        {hint}
      </Text>
    </FieldSection>
  );
};
