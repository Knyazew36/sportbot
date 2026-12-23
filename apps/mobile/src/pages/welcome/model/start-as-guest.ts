import { router } from 'expo-router';

import { enterGuest } from '@/shared/api';
import { ROUTES } from '@/shared/config/routes';
import { purgeErasedGuestDb } from '@/shared/db';
import { toast } from '@/shared/ui/kit/toast';

/** Дальше настройка или «Сегодня» — это решит гвард (app) по базе телефона */
export const startAsGuest = () => {
  // Прошлые данные стёрты не до конца — открывать ту базу нельзя
  if (!purgeErasedGuestDb()) {
    toast.error('Не получилось стереть старые данные. Перезапусти приложение');
    return;
  }
  enterGuest();
  router.replace(ROUTES.TODAY);
};
