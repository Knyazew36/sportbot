import { router, type Href } from 'expo-router';
import { Plus } from 'lucide-react-native';

import { ROUTES, routePath } from '@/shared/config/routes';
import { KeyLink } from '@/shared/ui/kit/KeyButton';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftEmpty } from '@/shared/ui/kit/SoftEmpty';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';

type EmptyComplexProps = {
  programId: number;
  complexId: number;
  title: string;
};

// Нажали «Начать», а в комплексе пусто: тренировку не создаём, зовём наполнить комплекс
export const EmptyComplex = ({ programId, complexId, title }: EmptyComplexProps) => (
  <Screen fullscreen header={<SoftTopBar onBack={() => router.replace(ROUTES.TODAY)} title={title} />}>
    <SoftEmpty
      title="В тренировке нет упражнений"
      description="Добавь упражнения — и можно начинать."
      action={
        <KeyLink to={routePath(ROUTES.PROGRAM_ADD_EXERCISE, { programId, complexId }) as Href} tone="blue" icon={Plus}>
          Добавить упражнения
        </KeyLink>
      }
    />
  </Screen>
);
