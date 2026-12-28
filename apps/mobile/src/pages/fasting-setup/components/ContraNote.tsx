import { useState } from 'react';
import { View } from 'react-native';
import { Stethoscope, X } from 'lucide-react-native';

import { Icon } from '@/shared/ui/kit/Icon';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';

// Показываем до первого включения: кому режим не подходит. Список — из общих предостережений в обзорах
// (до 18 лет, беременность и кормление, расстройства пищевого поведения, диабет), без обещаний пользы.
// Крестик прячет плашку до следующего захода на экран: прочитанным предупреждение считается при включении
export const ContraNote = () => {
  const [closed, setClosed] = useState(false);
  if (closed) return null;

  return (
    <View className="px-gutter">
      <Tile tone="outline" className="flex-row gap-3">
        <View className="bg-sb-ink/6 size-10 shrink-0 items-center justify-center rounded-full">
          <Icon as={Stethoscope} className="text-sb-ink size-[18px]" />
        </View>
        <View className="min-w-0 flex-1 gap-1.5">
          <Title size="sm" accessibilityRole="header" className="pr-8">
            Это не совет врача
          </Title>
          <Text size="sm" className="text-sb-ink/70">
            Голодание не подходит до 18 лет, при беременности и кормлении грудью, при расстройствах пищевого поведения.
            При диабете и других хронических болезнях — сначала поговори с врачом.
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
