import { useMyEntriesCount } from '@sportbot/api/entities/catalog'

import { SoftTabs } from '@/shared/ui/kit/SoftTabs'

export type LibraryTab = 'exercises' | 'stretches' | 'mine'

type LibraryTabsProps = {
  value: LibraryTab
  onValueChange: (tab: LibraryTab) => void
}

// Разделы справочника. У «Моих» счётчик — сколько своих записей уже есть
export const LibraryTabs = ({ value, onValueChange }: LibraryTabsProps) => {
  const count = useMyEntriesCount()
  return (
    <div className='px-gutter'>
      <SoftTabs<LibraryTab>
        ariaLabel='Раздел справочника'
        options={[
          { value: 'exercises', label: 'Упражнения' },
          { value: 'stretches', label: 'Растяжки' },
          { value: 'mine', label: 'Мои', count: count.data || undefined },
        ]}
        value={value}
        onValueChange={onValueChange}
        stretch
      />
    </div>
  )
}
