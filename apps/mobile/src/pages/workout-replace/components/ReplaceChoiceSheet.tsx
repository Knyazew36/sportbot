import { Repeat } from 'lucide-react-native';
import { View } from 'react-native';

import { Banner } from '@/shared/ui/kit/Banner';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SoftButton } from '@/shared/ui/kit/SoftButton';

import type { ReplaceChoice } from '../model/use-replace-flow';

type ReplaceChoiceSheetProps = {
  choice: ReplaceChoice | null;
  onClose: () => void;
  /** Название упражнения, которое заменяем */
  itemName?: string;
  complexName?: string;
  /** Тренировка из комплекса программы — тогда доступна замена насовсем */
  canReplaceInComplex: boolean;
  pending: boolean;
  onApply: (inComplex: boolean) => void;
};

// Выбор, как заменить: только на эту тренировку или насовсем в комплексе
export const ReplaceChoiceSheet = ({
  choice,
  onClose,
  itemName,
  complexName,
  canReplaceInComplex,
  pending,
  onApply,
}: ReplaceChoiceSheetProps) => (
  <Sheet
    open={choice != null}
    onOpenChange={(open) => !open && onClose()}
    title={`Заменить на «${choice?.name ?? ''}»`}
    description={`Только на эту тренировку или насовсем — в «${complexName ?? ''}» вместо «${itemName ?? ''}».`}
  >
    <View className="gap-2">
      {/* Гостевое упражнение живёт только на телефоне — проверять его некому */}
      {choice?.draft && choice.id > 0 && (
        <Banner>Черновик ушёл администратору на проверку — пока с пометкой «не проверено». Бот напишет исход.</Banner>
      )}
      <KeyButton tone="blue" icon={Repeat} loading={pending} onPress={() => onApply(false)}>
        Только сегодня
      </KeyButton>
      <SoftButton size="lg" disabled={pending || !canReplaceInComplex} onPress={() => onApply(true)}>
        Заменить насовсем
      </SoftButton>
    </View>
  </Sheet>
);
