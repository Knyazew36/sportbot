import { CircleHelp } from 'lucide-react-native';
import { View } from 'react-native';

import { type Reserve, RESERVE_LABEL, RESERVE_QUESTION, RESERVES } from '@sportbot/api/lib/reserve';
import { Icon } from '@/shared/ui/kit/Icon';
import { Pressable } from '@/shared/ui/kit/Pressable';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { Text } from '@/shared/ui/kit/Typography';

type ReserveFieldProps = {
  value: Reserve | null;
  onChange: (value: Reserve | null) => void;
  /** «?» — открыть справку: что это и зачем */
  onHelp: () => void;
};

// Запас повторов в окне ввода подхода: один необязательный тап. Повторное нажатие снимает ответ.
// «?» объясняет, что это и зачем: без объяснения вопрос выглядит лишней анкетой
export const ReserveField = ({ value, onChange, onHelp }: ReserveFieldProps) => (
  <View className="gap-2">
    <View className="flex-row items-center justify-between gap-2 px-1">
      <Text size="sm" medium className="text-sb-ink shrink">
        {RESERVE_QUESTION}
      </Text>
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
    <View className="flex-row gap-2">
      {RESERVES.map((option) => (
        <SoftButton
          key={option}
          variant={value === option ? 'primary' : 'tonal'}
          pressed={value === option}
          className="min-h-11 flex-1 px-2"
          onPress={() => onChange(value === option ? null : option)}
        >
          {RESERVE_LABEL[option]}
        </SoftButton>
      ))}
    </View>
  </View>
);
