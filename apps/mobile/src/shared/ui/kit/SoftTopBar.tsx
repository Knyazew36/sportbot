import type { ReactNode } from 'react';
import { View } from 'react-native';
import { router, type Href } from 'expo-router';
import { ArrowLeft, type LucideIcon } from 'lucide-react-native';

import { cn } from '@/shared/lib/utils';

import { SoftButton } from './SoftButton';
import { Text, Title } from './Typography';

type SoftTopBarProps = {
  title?: ReactNode;
  subtitle?: ReactNode;
  /** Есть «Назад»: шаг по истории, а без истории — на этот адрес */
  backTo?: Href;
  /** Своё действие «Назад» вместо перехода */
  onBack?: () => void;
  /** Крестик вместо стрелки: экран закрывают, а не возвращаются с него */
  backIcon?: LucideIcon;
  action?: ReactNode;
  className?: string;
};

// Шапка вложенного экрана: назад, заголовок, одно действие. Отдаётся в <Screen header={…}> — там она липкая
export const SoftTopBar = ({ title, subtitle, backTo, onBack, backIcon = ArrowLeft, action, className }: SoftTopBarProps) => (
  <View className={cn('px-gutter min-h-14 flex-row items-center gap-3 py-1.5', className)}>
    {Boolean(backTo) || Boolean(onBack) ? (
      <SoftButton
        variant="tonal"
        size="icon"
        icon={backIcon}
        accessibilityLabel="Назад"
        onPress={() => {
          if (onBack) onBack();
          else if (router.canGoBack()) router.back();
          // Href слишком велик для проверки типов (TS2590)
          else (router as { replace: (href: unknown) => void }).replace(backTo);
        }}
      />
    ) : null}
    <View className="min-w-0 flex-1">
      {title ? (
        <Title size="md" accessibilityRole="header" numberOfLines={1} className="text-sb-ink">
          {title}
        </Title>
      ) : null}
      {subtitle ? (
        <Text size="xs" numberOfLines={1} className="text-sb-ink/55">
          {subtitle}
        </Text>
      ) : null}
    </View>
    {action ? <View className="shrink-0 flex-row items-center gap-2">{action}</View> : null}
  </View>
);
