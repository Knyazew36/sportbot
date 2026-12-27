import { Children, type ReactNode } from 'react';
import { View } from 'react-native';

import { cn } from '@/shared/lib/utils';

import { Tile } from './Tile';
import { Label } from './label';
import { Title } from './Typography';

type QuestionTileProps = {
  title: string;
  description?: ReactNode;
  /** Две кнопки ответа (SoftButton) */
  children: ReactNode;
  className?: string;
};

// Вопрос, на который ждут ответа: подсвеченная плитка с двумя ответами рядом
export const QuestionTile = ({ title, description, children, className }: QuestionTileProps) => (
  <Tile tone="accent" className={cn('gap-3', className)}>
    <View className="gap-1">
      <Title size="lg" accessibilityRole="header">
        {title}
      </Title>
      <Label size="sm" className="text-sb-ink/55">
        {description}
      </Label>
    </View>
    <View className="flex-row gap-2.5">
      {Children.toArray(children).map((child, i) => (
        <View key={i} className="min-w-0 flex-1">
          {child}
        </View>
      ))}
    </View>
  </Tile>
);
