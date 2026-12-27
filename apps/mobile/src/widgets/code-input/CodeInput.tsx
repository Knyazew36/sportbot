import { View } from 'react-native';

import { ErrorText } from '@/shared/ui/kit/ErrorText';
import { SoftBoxInput } from '@/shared/ui/kit/SoftBoxInput';

type CodeInputProps = {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  /** Число цифр в коде */
  length: number;
  error?: { message?: string };
};

// Код из письма: подтверждение почты, сброс пароля и привязка почты в профиле
export const CodeInput = ({ value, onChange, onBlur, length, error }: CodeInputProps) => (
  <View className="gap-2">
    <SoftBoxInput
      large
      label="Код из письма"
      value={value}
      // Вставка из письма приносит пробелы — в коде только цифры
      onChangeText={(text) => onChange(text.replace(/\D/g, '').slice(0, length))}
      onBlur={onBlur}
      keyboardType="number-pad"
      autoComplete="one-time-code"
      textContentType="oneTimeCode"
      invalid={!!error}
    />
    <ErrorText errors={error} />
  </View>
);
