import { ArrowUp } from 'lucide-react-native';

import { RUSTORE_PAGE_URL } from '@/features/app-update/rustore';
import { useAppUpdate } from '@/features/app-update/use-app-update';
import { Banner } from '@/shared/ui/kit/Banner';

// Мягкое напоминание; обязательное обновление закрывает UpdateGate
export const UpdateBanner = () => {
  const { available } = useAppUpdate();
  if (!available) return null;

  return (
    <Banner icon={ArrowUp} action={{ label: 'Обновить', href: RUSTORE_PAGE_URL }} className="mx-gutter">
      Вышла новая версия приложения
    </Banner>
  );
};
