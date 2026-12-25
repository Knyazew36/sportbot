import { CircleHelp } from 'lucide-react-native';
import { View } from 'react-native';

import { type Reserve, RESERVE_LABEL, RESERVE_QUESTION, RESERVES } from '@sportbot/api/lib/reserve';
import { Icon } from '@/shared/ui/kit/Icon';
import { Pressable } from '@/shared/ui/kit/Pressable';
import { Segmented } from '@/shared/ui/kit/Segmented';
import { Eyebrow } from '@/shared/ui/kit/Typography';

const OPTIONS = RESERVES.map((value) => ({ value, label: RESERVE_LABEL[value] }));

type ReserveFieldProps = {
  value: Reserve | null;
  onChange: (value: Reserve | null) => void;
  /** «?» — открыть справку: что это и зачем */
  onHelp: () => void;
};

// Запас повторов в окне ввода подхода: один необязательный тап. Повторное нажатие снимает ответ.
// «?» объясняет, что это и зачем: без объяснения вопрос выглядит лишней анкетой
export const ReserveField = ({ value, onChange, onHelp }: ReserveFieldProps) => (
  <View className="gap-1.5">
    <View className="flex-row items-center justify-between gap-2">
      <Eyebrow>{RESERVE_QUESTION}</Eyebrow>
      {/* Зона нажатия 44 pt при иконке 20: hitSlop держит строку низкой */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Что такое запас повторов и зачем он нужен"
        hitSlop={12}
        onPress={onHelp}
      >
        <Icon as={CircleHelp} className="text-foreground/50 size-5" />
      </Pressable>
    </View>
    <Segmented<Reserve | ''>
      options={OPTIONS}
      value={value ?? ''}
      emptyValue=""
      onValueChange={(next) => onChange(next === '' ? null : next)}
      stretch
    />
  </View>
);
