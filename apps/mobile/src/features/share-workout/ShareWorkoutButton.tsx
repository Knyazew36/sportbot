import { Share2 } from 'lucide-react-native';

import { useShareWorkout } from '@/shared/local/entities/workout';

import { useIsGuest } from '@/shared/api';
import { useOnlineAction } from '@/shared/lib/hooks/use-online-action';
import { SoftButton } from '@/shared/ui/kit/SoftButton';

type ShareWorkoutButtonProps = {
  workoutId: number;
  className?: string;
  /** Квадратная кнопка без подписи: в тесном футере */
  iconOnly?: boolean;
};

// Карточку присылает бот — порт features/share-workout: её можно переслать в любой чат,
// а кнопка в ней откроет страницу результата. Нативный «Поделиться» картинкой — этап 2 (MOBILE_TZ.md, раздел 6)
export const ShareWorkoutButton = ({ workoutId, className, iconOnly }: ShareWorkoutButtonProps) => {
  const share = useShareWorkout();
  const net = useOnlineAction();
  // Карточку рисует и присылает сервер — гостю кнопку не показываем
  if (useIsGuest()) return null;
  return (
    <SoftButton
      variant="primary"
      size={iconOnly ? 'icon' : 'lg'}
      accessibilityLabel={net.label('Поделиться')}
      className={className}
      // Картинку сервер рисует несколько секунд — без индикатора кажется, что нажатие не сработало
      loading={share.isPending}
      disabled={net.disabled}
      icon={net.icon(Share2)}
      onPress={() => share.mutate(workoutId)}
    >
      {iconOnly ? null : share.isPending ? 'Готовим карточку…' : 'Поделиться'}
    </SoftButton>
  );
};
