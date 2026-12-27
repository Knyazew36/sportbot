import { View } from 'react-native';

import { Title } from './Typography';

// Буква в круге слева от строки: комплекс программы
export const LetterMark = ({ children }: { children: string }) => (
  <View className="bg-sb-ink/6 size-10 shrink-0 items-center justify-center rounded-full">
    <Title size="sm" maxFontSizeMultiplier={1.2} className="text-sb-ink">
      {children}
    </Title>
  </View>
);
