import { View } from 'react-native';

import { Text } from '@/shared/ui/kit/Typography';

// Разделитель «или через бота»: линия — подпись — линия
export const AuthDivider = ({ children }: { children: string }) => (
  <View className="flex-row items-center gap-3">
    <View className="bg-sb-ink/10 h-px flex-1" />
    <Text size="xs" className="text-sb-ink/55">
      {children}
    </Text>
    <View className="bg-sb-ink/10 h-px flex-1" />
  </View>
);
