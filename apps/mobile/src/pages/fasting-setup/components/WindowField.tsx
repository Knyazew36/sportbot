import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Utensils } from 'lucide-react-native';

import { eatingStart, FASTING_PROTOCOLS, findProtocol, formatFastDuration } from '@sportbot/api/entities/fasting';

import { Chip } from '@/shared/ui/kit/Chip';
import { Icon } from '@/shared/ui/kit/Icon';
import { Tile } from '@/shared/ui/kit/Tile';
import { Poster, Text } from '@/shared/ui/kit/Typography';

import type { FastWindow } from '../model/dial';
import { WindowDial } from './WindowDial';

type PeriodProps = {
  /** Знак периода: тот же, что на круге */
  sign: ReactNode;
  label: string;
  from: string;
  to: string;
};

// Период словами и временем: что на круге цветное, а что серое
const Period = ({ sign, label, from, to }: PeriodProps) => (
  <View className="min-w-0 flex-1 gap-1.5">
    <View className="flex-row items-center gap-1.5">
      {sign}
      <Text size="xs" className="text-sb-ink/55">
        {label}
      </Text>
    </View>
    {/* Без numeric: на iOS выравнивание ячеек цифр уводило всю строку в центр */}
    <Poster size="lg" fit>
      {`${from}–${to}`}
    </Poster>
  </View>
);

type WindowFieldProps = {
  value: FastWindow;
  onChange: (value: FastWindow) => void;
};

// Режим и окно одним полем: готовый режим ставит длину, круг — и длину, и время
export const WindowField = ({ value, onChange }: WindowFieldProps) => {
  const protocol = findProtocol(value.minutes);
  const eatFrom = eatingStart(value.start, value.minutes);

  return (
    <View className="gap-2.5">
      <View accessibilityLabel="Готовые режимы" className="flex-row gap-1.5">
        {FASTING_PROTOCOLS.map((p) => (
          <View key={p.hours} className="min-w-0 flex-1">
            <Chip
              selected={p.hours * 60 === value.minutes}
              onPress={() => onChange({ ...value, minutes: p.hours * 60 })}
              className="px-0"
            >
              {p.label}
            </Chip>
          </View>
        ))}
      </View>
      <Text size="xs" className="text-sb-ink/55 px-2">
        {protocol?.note ?? `Свой режим: ${formatFastDuration(value.minutes)} без еды`}
      </Text>

      <Tile className="gap-5">
        <View className="flex-row gap-3">
          <Period
            sign={<View className="bg-sb-fast size-2.5 shrink-0 rounded-full" />}
            label="Без еды"
            from={value.start}
            to={eatFrom}
          />
          <Period
            sign={<Icon as={Utensils} className="text-sb-ink/55 size-4 shrink-0" />}
            label="Окно еды"
            from={eatFrom}
            to={value.start}
          />
        </View>
        <WindowDial value={value} onChange={onChange} />
      </Tile>
    </View>
  );
};
