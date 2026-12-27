import { View } from 'react-native';
import { Plus } from 'lucide-react-native';

import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SoftButton } from '@/shared/ui/kit/SoftButton';

type AddPlaceSheetProps = {
  open: boolean;
  onClose: () => void;
  /** Комплекс программы, из которого тренировка; null — тренировка вне программы */
  complexName: string | null;
  pending: boolean;
  onApply: (inComplex: boolean) => void;
};

// «Куда добавить»: только в эту тренировку или ещё и в конец комплекса — тогда будет и в следующий раз
export const AddPlaceSheet = ({ open, onClose, complexName, pending, onApply }: AddPlaceSheetProps) => (
  <Sheet
    open={open}
    onOpenChange={(next) => !next && onClose()}
    title="Куда добавить"
    description={
      complexName
        ? `Только в эту тренировку или ещё и в конец «${complexName}» — тогда будет и в следующий раз.`
        : 'Встанет в конец сегодняшней тренировки.'
    }
  >
    <View className="gap-2">
      <KeyButton tone="blue" icon={Plus} loading={pending} onPress={() => onApply(false)}>
        Только сегодня
      </KeyButton>
      {complexName ? (
        <SoftButton size="lg" disabled={pending} onPress={() => onApply(true)}>
          И в комплекс
        </SoftButton>
      ) : null}
    </View>
  </Sheet>
);
