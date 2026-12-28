import { View } from 'react-native';

import { SoftLabel } from '@/shared/ui/kit/SoftField';
import { Text } from '@/shared/ui/kit/Typography';
import { SoftDateTimeField } from '@/widgets/soft-date-field/SoftDateTimeField';

type MomentFieldProps = {
  label: string;
  /** «2026-10-26T08:30» — строка datetime-local фронта: её ждут схемы пакета api */
  value: string;
  onChange: (value: string) => void;
  error?: string;
  /** Границы дня; время в пределах дня проверяет схема и запись в базу */
  min?: Date;
  max?: Date;
};

// Дата и время одним значением. Системного поля «дата со временем» в мобилке нет — два поля рядом
// собирают ту же строку, что datetime-local в вебе
export const MomentField = ({ label, value, onChange, error, min, max }: MomentFieldProps) => {
  const [date = '', time = ''] = value.split('T');
  // Красную рамку показываем на обоих полях, а текст ошибки — один раз под ними
  const invalid = error ? {} : undefined;

  return (
    <View className="gap-2">
      <SoftLabel>{label}</SoftLabel>
      <View className="flex-row gap-2">
        {/* Дате места больше: «30 сентября 2026» в половину ширины не влезает */}
        <View style={{ flex: 3 }}>
          <SoftDateTimeField
            mode="date"
            label={`${label}: день`}
            hideLabel
            value={date}
            onChange={(next) => onChange(`${next}T${time}`)}
            error={invalid}
            minimumDate={min}
            maximumDate={max}
          />
        </View>
        <View style={{ flex: 2 }}>
          <SoftDateTimeField
            mode="time"
            label={`${label}: время`}
            hideLabel
            value={time}
            onChange={(next) => onChange(`${date}T${next}`)}
            error={invalid}
          />
        </View>
      </View>
      {error ? (
        <Text size="xs" accessibilityRole="alert" className="text-sb-danger px-1">
          {error}
        </Text>
      ) : null}
    </View>
  );
};
