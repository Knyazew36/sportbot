import { ArrowDown, ArrowUp } from 'lucide-react-native';

import { SoftButton } from '@/shared/ui/kit/SoftButton';

type OrderButtonsProps = {
  /** Что двигаем: для скринридера */
  label: string;
  index: number;
  count: number;
  pending: boolean;
  onMove: (shift: -1 | 1) => void;
};

// Стрелки порядка: выше и ниже
export const OrderButtons = ({ label, index, count, pending, onMove }: OrderButtonsProps) => (
  <>
    <SoftButton
      variant="tonal"
      size="icon"
      icon={ArrowUp}
      accessibilityLabel={`Выше: ${label}`}
      disabled={index === 0 || pending}
      onPress={() => onMove(-1)}
    />
    <SoftButton
      variant="tonal"
      size="icon"
      icon={ArrowDown}
      accessibilityLabel={`Ниже: ${label}`}
      disabled={index === count - 1 || pending}
      onPress={() => onMove(1)}
    />
  </>
);
