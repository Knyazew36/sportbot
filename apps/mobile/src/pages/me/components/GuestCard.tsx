import { router } from 'expo-router';

import { ROUTES } from '@/shared/config/routes';
import { Button } from '@/shared/ui/kit/Button';
import { Notice } from '@/shared/ui/kit/Notice';
import { Rise } from '@/shared/ui/kit/Reveal';

// На месте карты участника: аккаунта нет, и человек должен знать, чем рискует
export const GuestCard = () => (
  <Rise className="px-gutter">
    <Notice kicker="без аккаунта" description="Данные только на этом телефоне. Потеряешь телефон, потеряешь историю.">
      <Button block onPress={() => router.push(ROUTES.LOGIN)}>
        Сохранить в аккаунт
      </Button>
    </Notice>
  </Rise>
);
