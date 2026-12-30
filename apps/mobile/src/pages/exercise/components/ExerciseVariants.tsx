import { router } from 'expo-router';

import type { CatalogExercise } from '@sportbot/api/entities/catalog';

import { ROUTES } from '@/shared/config/routes';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftSection } from '@/shared/ui/kit/SoftSection';

// То же движение с другим хватом или углом. Карточка у каждого своя, и статистика тоже
export const ExerciseVariants = ({ variants }: { variants: CatalogExercise['variants'] }) =>
  variants.length > 0 ? (
    <SoftSection title="Варианты">
      <RowGroup>
        {variants.map((v) => (
          <Row
            key={v.id}
            title={v.name}
            onPress={() => router.push({ pathname: ROUTES.EXERCISE, params: { exerciseId: String(v.id) } })}
          />
        ))}
      </RowGroup>
    </SoftSection>
  ) : null;
