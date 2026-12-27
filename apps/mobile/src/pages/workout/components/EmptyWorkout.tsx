import { router } from 'expo-router';

import { ROUTES } from '@/shared/config/routes';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftEmpty } from '@/shared/ui/kit/SoftEmpty';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';

type EmptyWorkoutProps = {
  title: string;
  onDiscard: () => void;
};

// В тренировке не осталось упражнений: остаётся только отменить её
export const EmptyWorkout = ({ title, onDiscard }: EmptyWorkoutProps) => (
  <Screen fullscreen header={<SoftTopBar onBack={() => router.replace(ROUTES.TODAY)} title={title} />}>
    <SoftEmpty
      title="В тренировке нет упражнений"
      description="Добавь упражнения в программе или отмени тренировку."
      action={
        <SoftButton variant="danger" size="lg" onPress={onDiscard}>
          Отменить тренировку
        </SoftButton>
      }
    />
  </Screen>
);
