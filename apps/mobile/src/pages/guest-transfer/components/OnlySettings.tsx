import { Trash2 } from 'lucide-react-native';

import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Screen } from '@/shared/ui/kit/Screen';
import { ScreenTitle } from '@/shared/ui/kit/ScreenTitle';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftStickyFooter } from '@/shared/ui/kit/SoftStickyFooter';

type OnlySettingsProps = { onDiscard: () => void; onLater: () => void };

export const OnlySettings = ({ onDiscard, onLater }: OnlySettingsProps) => (
  <Screen
    fullscreen
    className="pt-6 pb-8"
    footer={
      <SoftStickyFooter>
        <KeyButton icon={Trash2} onPress={onDiscard}>
          Убрать с телефона
        </KeyButton>
        <SoftButton variant="ghost" onPress={onLater}>
          Решу позже
        </SoftButton>
      </SoftStickyFooter>
    }
  >
    <ScreenTitle
      title="На телефоне только настройки"
      description="Тренировок и программ без аккаунта нет. Аккаунт останется как есть."
    />
  </Screen>
);
