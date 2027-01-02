import { View } from 'react-native';
import { Wind, X } from 'lucide-react-native';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { Icon } from '@/shared/ui/kit/Icon';
import { SoftButton, SoftLink } from '@/shared/ui/kit/SoftButton';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';

// Приглашение ведёт на страницу вакуума, а не в занятие: там техника и противопоказания.
// Тише баннера голодания — два ярких подряд спорили бы с карточкой дня
export const VacuumPromo = ({ onDismiss }: { onDismiss: () => void }) => (
  <View className="mx-gutter">
    <Tile tone="accent" className="gap-3">
      <View className="flex-row items-center gap-3 pr-9">
        <View className="bg-sb-blue size-12 shrink-0 items-center justify-center rounded-full">
          <Icon as={Wind} className="text-sb-paper size-5" />
        </View>
        <View className="min-w-0 flex-1 gap-0.5">
          <Title size="md" accessibilityRole="header">
            Вакуум живота
          </Title>
          <Text size="xs" className="text-sb-ink/70">
            Несколько коротких подходов с таймером
          </Text>
        </View>
      </View>
      <SoftLink to={routeHref(ROUTES.VACUUM)} variant="primary" size="sm">
        Посмотреть
      </SoftLink>
      <SoftButton
        variant="ghost"
        size="icon-sm"
        icon={X}
        accessibilityLabel="Скрыть баннер"
        className="absolute top-2 right-2"
        onPress={onDismiss}
      />
    </Tile>
  </View>
);
