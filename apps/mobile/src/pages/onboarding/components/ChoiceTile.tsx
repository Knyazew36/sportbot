import { View } from 'react-native';
import { Check } from 'lucide-react-native';

import { Button } from '@/shared/ui/kit/Button';
import { Icon } from '@/shared/ui/kit/Icon';
import { Poster } from '@/shared/ui/kit/Typography';
import { cn } from '@/shared/lib/utils';

type ChoiceTileProps = {
  title: string;
  selected: boolean;
  onPress: () => void;
  /** Высота плитки */
  className?: string;
};

// Крупный ответ на вопрос шага: плитка с тенью, выбранная залита
export const ChoiceTile = ({ title, selected, onPress, className }: ChoiceTileProps) => (
  <View className="flex-1">
    <Button
      block
      size="lg"
      variant={selected ? 'default' : 'outline'}
      accessibilityLabel={title}
      onPress={onPress}
      contentClassName={cn('h-32 flex-col items-start justify-end px-4 py-4', className)}
    >
      <Poster size="lg" className="leading-[34px]">{title}</Poster>
    </Button>
    {selected && (
      <View pointerEvents="none" className="absolute top-3 right-3">
        <Icon as={Check} className="text-primary-foreground size-6" />
      </View>
    )}
  </View>
);
