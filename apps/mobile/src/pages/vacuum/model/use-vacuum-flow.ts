import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';

import {
  suggestedLevel,
  suggestedPose,
  vacuumLevel,
  type VacuumPose,
  type VacuumSessionProgress,
} from '@sportbot/api/entities/vacuum';

// Поза и уровень выбраны, пока человек не нажал другое: значения из истории. Уровень зависит от позы,
// поэтому смена позы снимает ручной выбор уровня
export const useVacuumFlow = (history: VacuumSessionProgress[]) => {
  const [pickedPose, setPickedPose] = useState<VacuumPose>();
  const [pickedLevel, setPickedLevel] = useState<number>();
  const started = useRef(false);
  const pose = pickedPose ?? suggestedPose(history);
  const suggested = suggestedLevel(history, pose);
  const level = vacuumLevel(pickedLevel ?? suggested);

  // Страница остаётся в стеке под занятием: после возврата выбор снова берётся из истории.
  // Сбрасываем на возврате, а не на нажатии, иначе карточка уровня сменилась бы на глазах
  useFocusEffect(
    useCallback(() => {
      if (!started.current) return;
      started.current = false;
      setPickedPose(undefined);
      setPickedLevel(undefined);
    }, []),
  );

  return {
    pose,
    level,
    suggested: level.level === suggested,
    pickPose: (next: VacuumPose) => {
      setPickedPose(next);
      setPickedLevel(undefined);
    },
    pickLevel: setPickedLevel,
    markStarted: () => {
      started.current = true;
    },
  };
};
