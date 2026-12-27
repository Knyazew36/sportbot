import { router } from 'expo-router';

import { ROUTES } from '@/shared/config/routes';
import { LayoutAuth } from '@/shared/layouts/layout-auth/LayoutAuth';
import { BrandMark } from '@/shared/ui/kit/BrandMark';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { SoftButton } from '@/shared/ui/kit/SoftButton';

import { startAsGuest } from './model/start-as-guest';

// Первый экран без аккаунта и гостевого режима: начать сразу или войти
const WelcomePage = () => (
  <LayoutAuth
    title="Тренировка не теряется"
    description="План, подходы и серия на телефоне."
    top={<BrandMark />}
    footer={
      <SoftButton variant="ghost" onPress={() => router.push(ROUTES.LOGIN)}>
        Уже есть аккаунт
      </SoftButton>
    }
  >
    <KeyButton size="xl" onPress={startAsGuest}>
      Начать
    </KeyButton>
  </LayoutAuth>
);

export default WelcomePage;
