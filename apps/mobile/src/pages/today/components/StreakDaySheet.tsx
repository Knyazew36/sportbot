import { View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';

import { useStatsDay } from '@/shared/local/entities/stats';

import { ShareWorkoutButton } from '@/features/share-workout/ShareWorkoutButton';
import { routeHref, ROUTES } from '@/shared/config/routes';
import { capitalize, formatDate } from '@/shared/lib/format';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SoftLink } from '@/shared/ui/kit/SoftButton';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { DayWorkout } from '@/widgets/stats/DayWorkout';

type StreakDaySheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Остаётся заданной и после закрытия, чтобы шторка не опустела на анимации */
  date: string | null;
};

// Тренировки дня из серии: что делали, поделиться карточкой и перейти к полной странице с рекордами и правкой
export const StreakDaySheet = ({ open, onOpenChange, date }: StreakDaySheetProps) => {
  const day = useStatsDay(date);

  return (
    <Sheet
      fullHeight
      open={open}
      onOpenChange={onOpenChange}
      title={formatDate(date, 'd MMMM')}
      description={capitalize(formatDate(date, 'EEEE'))}
    >
      <SoftQueryState query={day} rows={3} className="">
        {(d) => (
          <View className="gap-8">
            {d.workouts.map((w) => (
              <View key={w.id} className="gap-3">
                <DayWorkout workout={w} />
                <View className="flex-row gap-2">
                  <ShareWorkoutButton workoutId={w.id} className="flex-1" />
                  <SoftLink
                    to={routeHref(ROUTES.STATS_WORKOUT, { workoutId: w.id })}
                    onPress={() => onOpenChange(false)}
                    variant="tonal"
                    size="lg"
                    className="flex-1"
                    iconRight={ChevronRight}
                  >
                    Подробнее
                  </SoftLink>
                </View>
              </View>
            ))}
          </View>
        )}
      </SoftQueryState>
    </Sheet>
  );
};
