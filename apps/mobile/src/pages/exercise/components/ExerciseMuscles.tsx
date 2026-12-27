import { View } from 'react-native';
import { TriangleAlert } from 'lucide-react-native';

import type { CatalogExercise } from '@sportbot/api/entities/catalog';
import { useLimitations } from '@/shared/local/entities/profile';

import { Banner } from '@/shared/ui/kit/Banner';
import { FactList, FactRow } from '@/shared/ui/kit/FactRow';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { Tag } from '@/shared/ui/kit/Tag';
import { Tile } from '@/shared/ui/kit/Tile';

const names = (muscles: { name: string }[]) => muscles.map((m) => m.name).join(', ');

// Мышцы и суставы. Суставы, на которые у пользователя действует ограничение, подсвечены
export const ExerciseMuscles = ({ exercise: e }: { exercise: CatalogExercise }) => {
  const limitations = useLimitations();
  const limited = new Set(limitations.data?.map((l) => l.jointId));

  return (
    <SoftSection title="Мышцы">
      <Tile className="py-1">
        <FactList>
          <FactRow label="Основные" value={names(e.primaryMuscles)} />
          {e.secondaryMuscles.length > 0 && <FactRow label="Помогают" value={names(e.secondaryMuscles)} />}
          {e.joints.length > 0 && (
            <FactRow
              label="Суставы под нагрузкой"
              value={
                <View className="flex-row flex-wrap justify-end gap-1.5">
                  {e.joints.map((j) => (
                    <Tag
                      key={j.id}
                      tone={limited.has(j.id) ? 'danger' : 'neutral'}
                      icon={limited.has(j.id) ? TriangleAlert : undefined}
                      className="self-auto"
                    >
                      {j.name}
                    </Tag>
                  ))}
                </View>
              }
            />
          )}
        </FactList>
      </Tile>
      {e.joints.some((j) => limited.has(j.id)) && (
        <Banner tone="danger" icon={TriangleAlert}>
          Нагружает сустав, на котором у тебя ограничение.
        </Banner>
      )}
    </SoftSection>
  );
};
