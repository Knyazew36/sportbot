import { View } from 'react-native';
import { Dices } from 'lucide-react-native';

import { useMuscles } from '@/shared/local/entities/catalog';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { Text } from '@/shared/ui/kit/Typography';

import type { CooldownFlow } from '../model/use-cooldown-flow';

// Заминка показалась короткой или хочется лучше растянуть мышцу: случайная растяжка или на выбранную мышцу
export const CooldownAdd = ({ flow }: { flow: CooldownFlow }) => {
  const muscles = useMuscles();
  return (
    <View className="gap-3">
      <SoftButton variant="tonal" size="lg" icon={Dices} disabled={flow.addPending} onPress={() => flow.addStretch()}>
        Случайная растяжка
      </SoftButton>
      <Text size="xs" tone="muted" className="px-1">
        Или на мышцу
      </Text>
      <View className="flex-row flex-wrap gap-2">
        {muscles.data?.map((muscle) => (
          <SoftButton key={muscle.id} disabled={flow.addPending} onPress={() => flow.addStretch(muscle.id)}>
            {muscle.name}
          </SoftButton>
        ))}
      </View>
    </View>
  );
};
