import { router } from 'expo-router';

import { ROUTES } from '@/shared/config/routes';
import { Banner } from '@/shared/ui/kit/Banner';

// Заминку предлагали до итога; кто пропустил — возвращаем сюда. Сделанную не навязываем повторно
export const CooldownNudge = ({ workoutId }: { workoutId: number }) => (
  <Banner
    className="mx-gutter"
    action={{
      label: 'Заминка',
      onPress: () => router.push({ pathname: ROUTES.COOLDOWN, params: { workoutId: String(workoutId) } }),
    }}
  >
    Заминка пропущена. Ещё не поздно растянуть мышцы, которые работали.
  </Banner>
);
