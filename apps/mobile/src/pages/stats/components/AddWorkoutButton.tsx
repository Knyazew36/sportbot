import { useState } from 'react';
import { View } from 'react-native';
import { Plus } from 'lucide-react-native';

import { SoftButton } from '@/shared/ui/kit/SoftButton';

import { ManualWorkoutSheet } from './ManualWorkoutSheet';

// Забыл отметить тренировку в боте или приложении — добавить её в посещения задним числом
export const AddWorkoutButton = () => {
  const [open, setOpen] = useState(false);
  return (
    <View className="px-gutter">
      <SoftButton variant="tonal" size="lg" icon={Plus} onPress={() => setOpen(true)}>
        Добавить тренировку вручную
      </SoftButton>
      <ManualWorkoutSheet open={open} onOpenChange={setOpen} />
    </View>
  );
};
