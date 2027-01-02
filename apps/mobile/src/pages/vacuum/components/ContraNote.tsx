import { useState } from 'react';
import { View } from 'react-native';
import { Stethoscope, X } from 'lucide-react-native';

import { Icon } from '@/shared/ui/kit/Icon';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';

// Противопоказания из источников (docs/decisions/vacuum-method.md). Крестик прячет плашку только до следующего
// захода на экран: перед занятием она снова на виду
export const ContraNote = () => {
  const [closed, setClosed] = useState(false);
  if (closed) return null;

  return (
    <View className="px-gutter">
      <Tile tone="outline" className="flex-row gap-3">
        <View className="bg-sb-ink/6 size-10 shrink-0 items-center justify-center rounded-full">
          <Icon as={Stethoscope} className="size-[18px]" />
        </View>
        <View className="min-w-0 flex-1 gap-1.5">
          <Title size="sm" accessibilityRole="header" className="pr-8">
            Кому вакуум нельзя
          </Title>
          <Text size="sm" className="text-sb-ink/70">
            Беременность, менструация и 4–5 дней после неё; болезни ЖКТ, органов брюшной полости и малого таза,
            недавние операции на них; высокое неконтролируемое давление и болезни сердца (в том числе АВ-блокада);
            тромбоз, глаукома; инфекции и острые воспаления; злокачественные образования, миома, внутриматочная
            спираль, грыжа.
          </Text>
          <Text size="sm" medium>
            При боли, головокружении или тошноте — прекрати.
          </Text>
        </View>
        <SoftButton
          variant="ghost"
          size="icon-sm"
          icon={X}
          accessibilityLabel="Скрыть предупреждение"
          className="absolute top-2 right-2"
          onPress={() => setClosed(true)}
        />
      </Tile>
    </View>
  );
};
