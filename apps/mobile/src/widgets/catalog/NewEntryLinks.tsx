import { Plus } from 'lucide-react-native';
import { View } from 'react-native';

import type { CatalogKind } from '@sportbot/api/entities/catalog';
import { cn } from '@/shared/lib/utils';
import { SoftButton } from '@/shared/ui/kit/SoftButton';

type NewEntryLinksProps = {
  /** Шторки создания живут на странице справочника: кнопки бывают в пустом состоянии, которое исчезает с первой записью */
  onCreate: (kind: CatalogKind) => void;
  /** В подвале — крупные, в пустом состоянии — как соседняя «Сбросить фильтры» */
  size?: 'default' | 'lg';
  className?: string;
};

// Нет нужного в справочнике — своя запись (frontend-tz, 11.4). Две кнопки в одну строку
export const NewEntryLinks = ({ onCreate, size = 'lg', className }: NewEntryLinksProps) => (
  <View className={cn('flex-row gap-2', className)}>
    <SoftButton
      variant="tonal"
      size={size === 'lg' ? 'lg' : 'md'}
      icon={Plus}
      className="flex-1 px-3"
      onPress={() => onCreate('exercise')}
    >
      Упражнение
    </SoftButton>
    <SoftButton
      variant="tonal"
      size={size === 'lg' ? 'lg' : 'md'}
      icon={Plus}
      className="flex-1 px-3"
      onPress={() => onCreate('stretch')}
    >
      Растяжку
    </SoftButton>
  </View>
);
