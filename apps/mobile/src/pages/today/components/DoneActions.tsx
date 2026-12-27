import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { ChartNoAxesColumn, Plus } from 'lucide-react-native';

import type { DayToday } from '@sportbot/api/entities/day';

import { ROUTES } from '@/shared/config/routes';
import { SoftButton, SoftLink } from '@/shared/ui/kit/SoftButton';

import { workoutHref } from '../model/cta';
import { OtherComplexSheet } from './OtherComplexSheet';

// Ещё одна тренировка (внеплановая, как в боте) или статистика
export const DoneActions = ({ day }: { day: DayToday }) => {
  const [pickOpen, setPickOpen] = useState(false);

  return (
    <>
      <View className="px-gutter flex-row items-center gap-2.5">
        <SoftButton icon={Plus} className="min-w-0 flex-1" disabled={!day.complexes.length} onPress={() => setPickOpen(true)}>
          Ещё одна тренировка
        </SoftButton>
        <SoftLink to={ROUTES.STATS} size="icon" variant="outline" icon={ChartNoAxesColumn} accessibilityLabel="Статистика" />
      </View>
      <OtherComplexSheet
        open={pickOpen}
        onOpenChange={setPickOpen}
        programName={day.programName}
        complexes={day.complexes}
        currentId={-1}
        onPick={(id) => router.push(workoutHref(id))}
      />
    </>
  );
};
