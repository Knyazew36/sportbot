import { View } from 'react-native';
import { CalendarX, Shuffle } from 'lucide-react-native';

import { useIsGuest } from '@/shared/api';
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { SectionHead } from '@/shared/ui/kit/SectionHead';
import { SoftButton } from '@/shared/ui/kit/SoftButton';

type PlanChangeProps = {
  canPick: boolean;
  onOpenOther: () => void;
  onSkip: () => Promise<unknown>;
};

// Два тихих действия в самом низу: нужны редко и не спорят с «Начать»
export const PlanChange = ({ canPick, onOpenOther, onSkip }: PlanChangeProps) => {
  const guest = useIsGuest();

  return (
    <View className="gap-3">
      <SectionHead title="Планы поменялись?" />
      <View className="px-gutter flex-row items-stretch gap-2.5">
        <SoftButton icon={Shuffle} className="min-w-0 flex-1 px-3" disabled={!canPick} onPress={onOpenOther}>
          Другая тренировка
        </SoftButton>
        <View className="min-w-0 flex-1">
          <ConfirmAction
            title="Сегодня не будешь?"
            description={guest ? 'Запишу пропуск.' : 'Запишу пропуск. Бот про сегодняшний день больше не спросит.'}
            confirmLabel="Записать пропуск"
            confirmVariant="default"
            onConfirm={onSkip}
            trigger={<SoftButton icon={CalendarX} className="grow px-3" />}
          >
            Сегодня не буду
          </ConfirmAction>
        </View>
      </View>
    </View>
  );
};
