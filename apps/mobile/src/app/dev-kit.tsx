import { Redirect } from 'expo-router';

import { ROUTES } from '@/shared/config/routes';
import DevKitPage from '@/pages/dev-kit/DevKitPage';

// Витрина kit — только в dev-сборке: sportbot://dev-kit (раздел — ?tab=lists)
export default function RouteDevKit() {
  if (!__DEV__) return <Redirect href={ROUTES.HOME} />;
  return <DevKitPage />;
}
