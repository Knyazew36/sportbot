import { router } from 'expo-router';

import { ROUTES, routeHref } from '@/shared/config/routes';

export const openEmail = () => router.push(routeHref(ROUTES.ME_EMAIL));
