import type { ReactNode } from 'react';
import { View } from 'react-native';

import { cn } from '@/shared/lib/utils';

import { SectionHead } from './SectionHead';
import { Text } from './Typography';

type SoftSectionProps = {
  /** Без заголовка: единственный блок экрана, название уже в шапке */
  title?: string;
  /** Приглушённое пояснение справа от заголовка: период, единицы, счётчик */
  aside?: ReactNode;
  /** Что значат цифры блока */
  note?: ReactNode;
  /** Плитки и списки: поля экрана секция задаёт сама */
  children: ReactNode;
  className?: string;
};

// Секция ленты: заголовок, строка пояснения и плитки под ними
export const SoftSection = ({ title, aside, note, children, className }: SoftSectionProps) => (
  <View className={cn('gap-2.5', className)}>
    {title ? (
      <SectionHead title={title} aside={aside} />
    ) : aside ? (
      <Text size="xs" className="px-inset text-sb-ink/55">
        {aside}
      </Text>
    ) : null}
    {note ? (
      <Text size="xs" className="px-inset text-sb-ink/55">
        {note}
      </Text>
    ) : null}
    <View className="px-gutter gap-2">{children}</View>
  </View>
);
