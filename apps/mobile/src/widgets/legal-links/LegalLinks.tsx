import { View } from 'react-native';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { ButtonLink } from '@/shared/ui/kit/ButtonLink';

// Ссылки на документы: регистрация, вход и раздел аккаунта
export const LegalLinks = () => (
  <View className="flex-row flex-wrap justify-center gap-x-4">
    <ButtonLink href={routeHref(ROUTES.LEGAL, { doc: 'privacy' })} variant="link" size="xs">
      Политика данных
    </ButtonLink>
    <ButtonLink href={routeHref(ROUTES.LEGAL, { doc: 'consent' })} variant="link" size="xs">
      Согласие
    </ButtonLink>
    <ButtonLink href={routeHref(ROUTES.LEGAL, { doc: 'rules' })} variant="link" size="xs">
      Правила
    </ButtonLink>
  </View>
);
