import { View } from 'react-native';
import { CodeXml } from 'lucide-react-native';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';

// Команда: это не настройки, поэтому отдельной группой после разделов.
// «Спасибо» звёздами нет: звёзды есть только в Telegram
export const Creators = () => (
  <View className="px-gutter mt-3">
    <RowGroup title="Создатели">
      <Row to={routeHref(ROUTES.ME_DEVELOPER)} icon={CodeXml} title="Разработчик" meta="KM Team, сделаем ваш проект" />
    </RowGroup>
  </View>
);
