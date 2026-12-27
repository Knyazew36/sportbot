import type { ComponentProps } from 'react';
import { View } from 'react-native';

import { formatSeconds } from '@/shared/lib/hooks/use-deadline-timer';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { timerFontSize } from '@/shared/ui/kit/timer-size';
import { Clock, TextClassContext } from '@/shared/ui/kit/Typography';

type TimedKeyProps = Pick<ComponentProps<typeof KeyButton>, 'tone' | 'icon' | 'onPress'> & {
  label: string;
  seconds: number;
  accessibilityLabel: string;
};

/** Кегль и ширина под время внутри клавиши: «1:05:30» ужимается, а не наезжает на подпись */
const TIME_FONT = 26;
const TIME_ROOM = 104;

// Клавиша с идущим временем: та же KeyButton, что «Начать подход». Время лежит поверх справа, а не внутри подписи:
// подпись KeyButton — Text, а Clock — ряд View с цифровыми ячейками
export const TimedKey = ({ label, seconds, accessibilityLabel, ...props }: TimedKeyProps) => {
  const time = formatSeconds(seconds);
  return (
    <View>
      <KeyButton {...props} accessibilityLabel={`${accessibilityLabel}, ${time}`}>
        {label}
      </KeyButton>
      <View pointerEvents="none" className="absolute top-0 right-5 bottom-0 justify-center">
        <TextClassContext.Provider value="text-black">
          <Clock fontSize={timerFontSize(time, TIME_FONT, TIME_ROOM)}>{time}</Clock>
        </TextClassContext.Provider>
      </View>
    </View>
  );
};
