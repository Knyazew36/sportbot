import { router } from 'expo-router';

import { ROUTES } from '@/shared/config/routes';

// Гость мог прийти по ссылке снаружи — тогда «назад» некуда
export const back = () => (router.canGoBack() ? router.back() : router.replace(ROUTES.TODAY));

/** Тренировка — модальное окно: вход открылся бы под ним, поэтому сначала закрываем */
export const openLogin = (inWorkout: boolean) => {
  if (inWorkout) router.dismissTo(ROUTES.TODAY);
  router.push(ROUTES.LOGIN);
};
