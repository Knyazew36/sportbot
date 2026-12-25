import { useRef, useState } from 'react';
import { Keyboard } from 'react-native';
import { router } from 'expo-router';

import { type Workout } from '@sportbot/api/entities/workout';
import { useAddItems } from '@/shared/local/entities/workout';
import { ROUTES } from '@/shared/config/routes';
import { local } from '@/shared/lib/local';
import { pickedKey } from '@/shared/lib/workout-keys';

/** Добавление в идущую тренировку: выбранные в подборе ждут ответа «только сегодня или в комплекс» */
export const useAddFlow = (workout: Workout) => {
  const add = useAddItems();
  const [picked, setPicked] = useState<number[] | null>(null);
  // Замок сразу, а не по isPending: два быстрых нажатия проходят до перерисовки и добавили бы дважды
  const sent = useRef(false);

  const submit = (exerciseIds: number[], inComplex: boolean) => {
    if (sent.current) return;
    sent.current = true;
    const before = new Set(workout.exercises.map((e) => e.id));
    void add.mutateAsync({ workoutId: workout.id, exerciseIds, inComplex }).then((next) => {
      // Добавили посреди тренировки — остаёмся на текущем упражнении. Всё прежнее сделано —
      // открываем первое добавленное, иначе экран так и стоял бы на последнем сделанном
      const added = next.exercises.find((e) => !before.has(e.id));
      if (added && workout.exercises.every((e) => e.done)) local.set(pickedKey(workout.id), String(added.id));
      // Тренировка лежит под подбором в стеке — возвращаемся к ней
      if (router.canGoBack()) router.back();
      else router.replace(ROUTES.WORKOUT);
    }).catch(() => {
      // Тост с ошибкой показывает общий обработчик — здесь только даём повторить
      sent.current = false;
    });
  };

  const apply = (inComplex: boolean) => {
    if (picked) submit(picked, inComplex);
  };

  // Вне программы спрашивать «куда добавить» не о чем
  const pick = (exerciseIds: number[]) => {
    // Нажали «+» из поиска: клавиатура закрыла бы «Куда добавить»
    Keyboard.dismiss();
    if (workout.complexId) setPicked(exerciseIds);
    else submit(exerciseIds, false);
  };

  return { picked, setPicked, pick, apply, pending: add.isPending };
};
