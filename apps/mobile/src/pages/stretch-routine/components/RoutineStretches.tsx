import { useState } from 'react';
import { View } from 'react-native';

import type { StretchRoutine } from '@sportbot/api/entities/stretch-routine';
import { toAssetUrl } from '@/shared/api';
import { RowGroup } from '@/shared/ui/kit/RowGroup';
import { CatalogRow } from '@/widgets/catalog/CatalogRow';
import { ExerciseSheet } from '@/widgets/exercise-sheet/ExerciseSheet';

// Состав комплекса. Карточка — в шторке, чтобы не терять место в списке
export const RoutineStretches = ({ stretches }: { stretches: StretchRoutine['stretches'] }) => {
  const [opened, setOpened] = useState<{ id: number; name: string } | null>(null);
  return (
    <View className="px-gutter">
      <RowGroup title="Состав">
        {stretches.map((s) => (
          <CatalogRow
            key={s.id}
            name={s.name}
            imageUrl={toAssetUrl(s.imageUrl) ?? null}
            meta={`${s.muscles}, ${s.holdSeconds} с${s.perSide ? ' × 2' : ''}`}
            onPress={() => setOpened({ id: s.id, name: s.name })}
          />
        ))}
      </RowGroup>
      <ExerciseSheet exercise={opened} kind="stretch" onOpenChange={(open) => !open && setOpened(null)} />
    </View>
  );
};
