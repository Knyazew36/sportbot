import { View } from 'react-native';

import { SectionHead } from '@/shared/ui/kit/SectionHead';
import { Text } from '@/shared/ui/kit/Typography';

type SectionHeadingProps = {
  title: string;
  aside: string;
  action?: { label: string; onPress: () => void };
};

// Заголовок блока витрины: пояснение строкой ниже
export const SectionHeading = ({ title, aside, action }: SectionHeadingProps) => (
  <View className="gap-0.5">
    <SectionHead title={title} action={action} />
    <Text size="xs" className="px-5 text-sb-ink/55">
      {aside}
    </Text>
  </View>
);
