import { useState } from 'react';

/** Шторки экрана упражнения: «Техника» и «История» открываются из нескольких мест */
export const useExerciseSheets = () => {
  const [technique, setTechnique] = useState(false);
  const [history, setHistory] = useState(false);

  return {
    technique,
    history,
    openTechnique: () => setTechnique(true),
    openHistory: () => setHistory(true),
    setTechnique,
    setHistory,
  };
};

export type ExerciseSheets = ReturnType<typeof useExerciseSheets>;
