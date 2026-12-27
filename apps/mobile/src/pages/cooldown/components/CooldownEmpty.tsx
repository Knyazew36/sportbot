import { router, type Href } from 'expo-router';
import { ArrowRight, StretchHorizontal } from 'lucide-react-native';

import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftEmpty } from '@/shared/ui/kit/SoftEmpty';
import { SoftStickyFooter } from '@/shared/ui/kit/SoftStickyFooter';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';

// На отработавшие мышцы растяжек не нашлось
export const CooldownEmpty = ({ back }: { back: Href }) => (
  <Screen
    fullscreen
    header={<SoftTopBar onBack={() => router.replace(back)} title="Заминка" />}
    footer={
      <SoftStickyFooter>
        <KeyButton tone="blue" icon={ArrowRight} onPress={() => router.replace(back)}>
          К итогу
        </KeyButton>
      </SoftStickyFooter>
    }
  >
    <SoftEmpty
      icon={StretchHorizontal}
      title="Растяжек под эту тренировку нет"
      description="На мышцы, которые работали, подходящих растяжек нет."
    />
  </Screen>
);
