import { View } from 'react-native';

import { useMyEntriesCount } from '@sportbot/api/entities/catalog';
import { SoftTabs } from '@/shared/ui/kit/SoftTabs';

export type LibraryTab = 'exercises' | 'stretches';

type LibraryTabsProps = {
  value: LibraryTab;
  onValueChange: (tab: LibraryTab) => void;
  /** У гостя своих записей нет — вкладки «Мои» тоже */
  withMine: boolean;
  onMine: () => void;
};

type TabsProps = Omit<LibraryTabsProps, 'withMine'> & { mine?: { count?: number } };

const Tabs = ({ value, onValueChange, onMine, mine }: TabsProps) => (
  <View className="px-gutter">
    <SoftTabs<LibraryTab | 'mine'>
      ariaLabel="Раздел справочника"
      options={[
        { value: 'exercises', label: 'Упражнения' },
        { value: 'stretches', label: 'Растяжки' },
        ...(mine ? [{ value: 'mine' as const, label: 'Мои', count: mine.count }] : []),
      ]}
      value={value}
      onValueChange={(next) => (next === 'mine' ? onMine() : onValueChange(next))}
      stretch
    />
  </View>
);

// Отдельным компонентом: счётчик запрашиваем только не у гостя
const TabsWithMine = (props: Omit<TabsProps, 'mine'>) => {
  const count = useMyEntriesCount();
  return <Tabs {...props} mine={{ count: count.data || undefined }} />;
};

// Разделы справочника. «Мои» — переход на отдельный экран, поэтому выбранной не бывает.
// У «Моих» счётчик — сколько своих записей уже есть
export const LibraryTabs = ({ withMine, ...props }: LibraryTabsProps) =>
  withMine ? <TabsWithMine {...props} /> : <Tabs {...props} />;
