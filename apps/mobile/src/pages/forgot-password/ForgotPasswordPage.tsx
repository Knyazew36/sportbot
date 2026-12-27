import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound, Mail } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';
import { router } from 'expo-router';

import { getApiErrorMessage } from '@/shared/api';
import { ROUTES } from '@/shared/config/routes';
import { LayoutAuth } from '@/shared/layouts/layout-auth/LayoutAuth';
import { ErrorText } from '@/shared/ui/kit/ErrorText';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField';

import { forgotPasswordSchema, useForgotPassword, type ForgotPasswordValues } from '@sportbot/api/entities/session';

// Сброс пароля, шаг 1 — порт pages/forgot-password.
// Сервер отвечает одинаково для существующего и несуществующего email — сразу ведём на ввод кода
const ForgotPasswordPage = () => {
  const forgot = useForgotPassword();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordValues>({ resolver: zodResolver(forgotPasswordSchema) });

  const onSubmit = handleSubmit(({ email }) =>
    forgot.mutate(email, {
      onSuccess: () => {
        router.push({ pathname: ROUTES.RESET_PASSWORD, params: { email } });
      },
    }),
  );

  return (
    <LayoutAuth
      title="Сброс пароля"
      icon={KeyRound}
      lead="Бывает"
      description="Укажите email аккаунта — пришлём код для смены пароля."
      footer={
        <SoftButton variant="ghost" onPress={() => router.push(ROUTES.LOGIN)}>
          Вернуться ко входу
        </SoftButton>
      }
    >
      <View className="gap-4">
        <Controller
          control={control}
          name="email"
          render={({ field: { value, onChange, onBlur } }) => (
            <SoftFieldBox label="Email" error={errors.email?.message}>
              <SoftInput
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                autoComplete="email"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </SoftFieldBox>
          )}
        />
        {forgot.isError && <ErrorText>{getApiErrorMessage(forgot.error)}</ErrorText>}
        <KeyButton icon={Mail} loading={forgot.isPending} onPress={onSubmit}>
          Получить код
        </KeyButton>
      </View>
    </LayoutAuth>
  );
};

export default ForgotPasswordPage;
