import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowRight } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';

import { MessengerButtons } from '@/features/messenger-login/MessengerButtons';
import { getApiErrorMessage, getApiErrorStatus, useIsGuest } from '@/shared/api';
import { ROUTES } from '@/shared/config/routes';
import { LayoutSign } from '@/shared/layouts/layout-sign/LayoutSign';
import { ErrorText } from '@/shared/ui/kit/ErrorText';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField';
import { LegalNotice } from '@/widgets/legal-links/LegalNotice';
import { PasswordInput } from '@/widgets/password-input/PasswordInput';

import {
  loginSchema,
  useLogin,
  type LoginValues,
} from '@sportbot/api/entities/session';

// Вход по email — порт pages/login. После успеха токен сохранён — гвард (auth) сам уводит на «Сегодня»
const LoginPage = () => {
  const { email: paramEmail } = useLocalSearchParams<{ email?: string }>();
  const login = useLogin();
  const guest = useIsGuest();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: paramEmail ?? '', password: '' },
  });

  const onSubmit = handleSubmit((values) =>
    login.mutate(values, {
      onError: (error) => {
        // 403 — почта не подтверждена: сервер уже выслал новый код, ведём на его ввод
        if (getApiErrorStatus(error) === 403) {
          router.push({ pathname: ROUTES.VERIFY_EMAIL, params: { email: values.email } });
        }
      },
    }),
  );

  return (
    <LayoutSign tab="login" lead="С возвращением" title="Вход">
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
        <Controller
          control={control}
          name="password"
          render={({ field: { value, onChange, onBlur } }) => (
            <SoftFieldBox label="Пароль" error={errors.password?.message}>
              <PasswordInput
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                autoComplete="current-password"
                onSubmitEditing={() => onSubmit()}
              />
            </SoftFieldBox>
          )}
        />
      </View>
      <SoftButton variant="ghost" className="mt-1 self-end" onPress={() => router.push(ROUTES.FORGOT_PASSWORD)}>
        Не помню пароль
      </SoftButton>

      <View className="mt-3 gap-4">
        {login.isError && <ErrorText>{getApiErrorMessage(login.error)}</ErrorText>}
        <KeyButton icon={ArrowRight} loading={login.isPending} onPress={onSubmit}>
          Войти
        </KeyButton>

        <MessengerButtons />

        {guest && (
          <SoftButton variant="ghost" className="self-center" onPress={() => router.dismissTo(ROUTES.TODAY)}>
            Вернуться без аккаунта
          </SoftButton>
        )}
      </View>
    </LayoutSign>
  );
};

export default LoginPage;
