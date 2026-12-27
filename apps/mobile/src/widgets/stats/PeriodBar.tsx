import { View } from 'react-native';

import { Chip } from '@/shared/ui/kit/Chip';

import { PERIODS, usePeriod } from './periods';

// Один переключатель периода на экран — порт widgets/stats/PeriodBar.tsx: прогресс, посещаемость и вес тела
// меняются вместе. Чипами, а не вкладками — иначе под вкладками разделов стояли бы вторые такие же
export const PeriodBar = () => {
  const [period, setPeriod] = usePeriod();

  return (
    <View accessibilityLabel="Период" className="px-gutter flex-row gap-2">
      {PERIODS.map((p) => (
        <Chip key={p.value} selected={p.value === period} onPress={() => setPeriod(p.value)} className="flex-1 justify-center">
          {p.label}
        </Chip>
      ))}
    </View>
  );
};
