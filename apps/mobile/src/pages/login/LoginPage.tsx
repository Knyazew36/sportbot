import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowRight, MessageCircle, Send } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';

import { setPendingLogin } from '@/features/messenger-login/pending-login';
import { useOpenMessengerLogin } from '@/features/messenger-login/use-open-messenger-login';
import { getApiErrorMessage, getApiErrorStatus, useIsGuest } from '@/shared/api';
import { ROUTES } from '@/shared/config/routes';
import { IS_RUSTORE } from '@/shared/config/store';
import { AuthDivider } from '@/shared/layouts/layout-auth/LayoutAuth';
import { LayoutSign } from '@/shared/layouts/layout-sign/LayoutSign';
import { Button } from '@/shared/ui/kit/Button';
import { ErrorText } from '@/shared/ui/kit/ErrorText';
import { FormCell, FormSheet } from '@/shared/ui/kit/FormSheet';
import { LegalNotice } from '@/widgets/legal-links/LegalNotice';

import {
  loginSchema,
  useLogin,
  type LoginValues,
  type MessengerProvider,
} from '@sportbot/api/entities/session';

// Вход по email — порт pages/login. После успеха токен сохранён — гвард (auth) сам уводит на «Сегодня»
const LoginPage = () => {
  const { email: paramEmail } = useLocalSearchParams<{ email?: string }>();
  const login = useLogin();
  const guest = useIsGuest();
  const messenger = useOpenMessengerLogin();

  // Один тап: ссылка → сразу мессенджер, а этот стек уже ждёт подтверждения на экране статуса
  const openMessenger = (provider: MessengerProvider) =>
    messenger.open(provider, (data) => {
      setPendingLogin(provider, data);
      router.push({ pathname: ROUTES.MESSENGER_LOGIN, params: { provider } });
    });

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
    <LayoutSign tab="login" lead="с возвращением —" title="Вход">
      <FormSheet>
        <Controller
          control={control}
          name="email"
          render={({ field: { value, onChange, onBlur } }) => (
            <FormCell
              label="Email"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              autoComplete="email"
              keyboardType="email-address"
              autoCapitalize="none"
              error={errors.email}
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field: { value, onChange, onBlur } }) => (
            <FormCell
              label="Пароль"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              secureTextEntry
              autoComplete="current-password"
              autoCapitalize="none"
              onSubmitEditing={() => onSubmit()}
              error={errors.password}
            />
          )}
        />
      </FormSheet>
      <Button variant="link" size="xs" className="mt-1 self-end" onPress={() => router.push(ROUTES.FORGOT_PASSWORD)}>
        Не помню пароль
      </Button>

      <View className="mt-3 gap-4">
        {login.isError && <ErrorText>{getApiErrorMessage(login.error)}</ErrorText>}
        <Button size="lg" block spread iconRight={ArrowRight} loading={login.isPending} onPress={onSubmit}>
          Войти
        </Button>

        <AuthDivider>или через бота</AuthDivider>
        <View className="flex-row gap-3">
          {IS_RUSTORE ? null : (
            <Button
              variant="outline"
              block
              icon={Send}
              className="flex-1"
              loading={messenger.pendingProvider === 'telegram'}
              disabled={!!messenger.pendingProvider}
              onPress={() => openMessenger('telegram')}
            >
              Telegram
            </Button>
          )}
          <Button
            variant="outline"
            block
            icon={MessageCircle}
            className="flex-1"
            loading={messenger.pendingProvider === 'max'}
            disabled={!!messenger.pendingProvider}
            onPress={() => openMessenger('max')}
          >
            MAX
          </Button>
        </View>
        <LegalNotice lead="Входя через бота, я даю согласие на" />

        {guest && (
          <Button variant="link" size="sm" className="self-center" onPress={() => router.dismissTo(ROUTES.TODAY)}>
            Вернуться без аккаунта
          </Button>
        )}
      </View>
    </LayoutSign>
  );
};

export default LoginPage;
