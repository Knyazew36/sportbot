import { router } from 'expo-router';

import { ROUTES, routeHref } from '@/shared/config/routes';
import { Button } from '@/shared/ui/kit/Button';
import { Notice } from '@/shared/ui/kit/Notice';
import { Rise } from '@/shared/ui/kit/Reveal';

// Вошли, а перенос отложили или он не прошёл
export const GuestRecordsCard = () => (
  <Rise className="px-gutter">
    <Notice kicker="на этом телефоне" description="На телефоне остались записи без аккаунта.">
      <Button block onPress={() => router.push(routeHref(ROUTES.GUEST_TRANSFER))}>
        Разобраться
      </Button>
    </Notice>
  </Rise>
);
