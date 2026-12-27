import { router, type Href } from 'expo-router';

import { haptic } from '@/shared/lib/haptics';

/** Что может быть у нажимаемого элемента kit: переход (`to`, как во фронте) и/или свой обработчик */
export type PressTarget = {
  to?: Href;
  onPress?: () => void;
};

export const isPressable = ({ to, onPress }: PressTarget) => Boolean(to) || Boolean(onPress);

export const pressTarget =
  ({ to, onPress }: PressTarget) =>
  () => {
    haptic.tap();
    onPress?.();
    // Href — слишком большое объединение, TS его не считает (TS2590)
    if (to) (router as { push: (href: unknown) => void }).push(to);
  };
