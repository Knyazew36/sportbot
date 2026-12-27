import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Title } from '@/shared/ui/kit/Typography';
import { upperFirst } from '@/widgets/workout/upper-first';

type BlockTitleProps = {
  title: string;
  /** Справа: счёт или полоски подходов */
  right?: ReactNode;
};

// Шапка блока на экране упражнения: заголовок обычным регистром и счёт справа
export const BlockTitle = ({ title, right }: BlockTitleProps) => (
  <View className="flex-row items-center justify-between gap-3">
    <Title size="md" className="text-sb-ink shrink">
      {upperFirst(title)}
    </Title>
    {right}
  </View>
);
