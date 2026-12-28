import { router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';

import type { CatalogExercise } from '@sportbot/api/entities/catalog';

import { ROUTES } from '@/shared/config/routes';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftSection } from '@/shared/ui/kit/SoftSection';

// То же движение с другим хватом или углом. Карточка у каждого своя, и статистика тоже
export const ExerciseVariants = ({ variants }: { variants: CatalogExercise['variants'] }) =>
  variants.length > 0 ? (
    <SoftSection title="Варианты">
      {variants.map((v) => (
        <SoftButton
          key={v.id}
          variant="tonal"
          size="lg"
          icon={ChevronRight}
          onPress={() => router.push({ pathname: ROUTES.EXERCISE, params: { exerciseId: String(v.id) } })}
        >
          {v.name}
        </SoftButton>
      ))}
    </SoftSection>
  ) : null;
