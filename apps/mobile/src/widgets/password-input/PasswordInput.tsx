import { useState, type ComponentProps } from 'react';
import { Eye, EyeOff } from 'lucide-react-native';

import { Icon } from '@/shared/ui/kit/Icon';
import { Pressable } from '@/shared/ui/kit/Pressable';
import { SoftInput } from '@/shared/ui/kit/SoftField';

// Пароль с «глазом»: вход, регистрация, почта и удаление аккаунта
export const PasswordInput = (props: Omit<ComponentProps<typeof SoftInput>, 'secureTextEntry' | 'trail'>) => {
  const [shown, setShown] = useState(false);

  return (
    <SoftInput
      autoCapitalize="none"
      autoCorrect={false}
      {...props}
      secureTextEntry={!shown}
      trail={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={shown ? 'Скрыть пароль' : 'Показать пароль'}
          onPress={() => setShown((v) => !v)}
          className="size-11 items-center justify-center"
        >
          <Icon as={shown ? EyeOff : Eye} />
        </Pressable>
      }
    />
  );
};
