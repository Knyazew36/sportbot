import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Rise } from '@/shared/ui/kit/Reveal';
import { Text, Title } from '@/shared/ui/kit/Typography';
import { upperFirst } from '@/widgets/workout/upper-first';

type EditItemSectionProps = {
  title: string;
  /** «суперсет A1» */
  aside?: string;
  /** Убрать упражнение: кнопка в шапке, поэтому SoftSection с текстовым действием не подходит */
  action?: ReactNode;
  children: ReactNode;
};

// Упражнение прошедшей тренировки в правке: шапка с действием и подходы под ней
export const EditItemSection = ({ title, aside, action, children }: EditItemSectionProps) => (
  <Rise>
    <View className="gap-2.5 px-gutter">
      <View className="flex-row items-center gap-3 pl-2">
        <View className="min-w-0 flex-1">
          <Title size="lg" accessibilityRole="header" className="text-sb-ink">
            {title}
          </Title>
          {aside ? (
            <Text size="xs" tone="muted">
              {upperFirst(aside)}
            </Text>
          ) : null}
        </View>
        {action}
      </View>
      <View>{children}</View>
    </View>
  </Rise>
);
