import { router } from 'expo-router';

import { ROUTES, routeHref } from '@/shared/config/routes';

export const leave = () => {
  if (router.canGoBack()) router.back();
  else router.replace(routeHref(ROUTES.ME_SECTION, { section: 'account' }));
};
