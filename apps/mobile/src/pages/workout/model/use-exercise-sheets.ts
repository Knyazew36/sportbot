import { useState } from 'react';

/** Шторки экрана упражнения: «Техника» и «История» открываются из нескольких мест, «Почему такая цель» — по цели */
export const useExerciseSheets = () => {
  const [technique, setTechnique] = useState(false);
  const [history, setHistory] = useState(false);
  const [target, setTarget] = useState(false);

  return {
    technique,
    history,
    target,
    openTarget: () => setTarget(true),
    setTarget,
    openTechnique: () => setTechnique(true),
    openHistory: () => setHistory(true),
    setTechnique,
    setHistory,
  };
};

export type ExerciseSheets = ReturnType<typeof useExerciseSheets>;
