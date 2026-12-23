import { router } from 'expo-router';
import { ArrowRight } from 'lucide-react-native';

import { ROUTES } from '@/shared/config/routes';
import { LayoutAuth } from '@/shared/layouts/layout-auth/LayoutAuth';
import { Button } from '@/shared/ui/kit/Button';

import { BrandMark } from '@/shared/ui/kit/BrandMark';
import { startAsGuest } from './model/start-as-guest';

// Первый экран без аккаунта и гостевого режима: начать сразу или войти
const WelcomePage = () => (
  <LayoutAuth
    title="Тренировка не теряется"
    description="План, подходы и серия на телефоне."
    top={<BrandMark />}
    footer={
      <Button variant="link" size="sm" className="self-center" onPress={() => router.push(ROUTES.LOGIN)}>
        Уже есть аккаунт
      </Button>
    }
  >
    <Button size="lg" block spread iconRight={ArrowRight} onPress={startAsGuest}>
      Начать
    </Button>
  </LayoutAuth>
);

export default WelcomePage;
