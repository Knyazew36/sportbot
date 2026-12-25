import { useContext } from 'react';
import { Text, View } from 'react-native';

import { cn } from '@/shared/lib/utils';
import { TextClassContext } from '@/shared/ui/kit/Typography';

// Подпись кнопки отдыха: действие и под ним — что ждёт дальше. Цвет берёт у кнопки
export const RestButtonLabel = ({ label, hint }: { label: string; hint?: string }) => {
  const textClass = useContext(TextClassContext);
  return (
    <View className="shrink items-center gap-1">
      <Text className={textClass}>{label}</Text>
      {hint && <Text className={cn(textClass, 'text-[16px] leading-[19px]')}>{hint}</Text>}
    </View>
  );
};
