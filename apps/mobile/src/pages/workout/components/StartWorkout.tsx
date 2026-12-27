import { errorCatch } from '@front-cmdt/utils/error-catch';
import { router } from 'expo-router';

import { ROUTES } from '@/shared/config/routes';
import { PageLoader } from '@/shared/ui/kit/PageLoader';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftScreenState } from '@/shared/ui/kit/SoftScreenState';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';

import { useStartWorkout } from '../model/use-start-workout';
import { EmptyComplex } from './EmptyComplex';
import { WarmupStart } from './WarmupStart';

const header = <SoftTopBar onBack={() => router.replace(ROUTES.TODAY)} title="Тренировка" />;

/** Начать тренировку, если её ещё нет: «Начать» с «Сегодня» ведёт сюда с complexId */
export const StartWorkout = ({ complexId }: { complexId?: number }) => {
  const { start, empty, warmup } = useStartWorkout(complexId);

  if (empty) return <EmptyComplex {...empty} />;

  // Тренировка создаётся на телефоне сразу, сеть не нужна: отказ здесь — по делу (нет программы, пустой комплекс)
  if (start.isError)
    return (
      <Screen fullscreen header={header} className="px-gutter">
        <SoftScreenState
          state="empty"
          title="Не получилось начать"
          description={String(errorCatch(start.error) || 'Проверь, что в активной программе есть тренировка с упражнениями.')}
          action={
            <SoftButton variant="tonal" size="lg" onPress={() => router.replace(ROUTES.TODAY)}>
              На «Сегодня»
            </SoftButton>
          }
        />
      </Screen>
    );

  // Вместо лоадера сразу экран разминки: состав известен по комплексу, тренировка допишется под ним
  if (warmup) return <WarmupStart {...warmup} />;

  return <PageLoader />;
};
