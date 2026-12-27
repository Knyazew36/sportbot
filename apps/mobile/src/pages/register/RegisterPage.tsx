import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';
import { router } from 'expo-router';

import { MessengerButtons } from '@/features/messenger-login/MessengerButtons';
import { getApiErrorMessage } from '@/shared/api';
import { ROUTES } from '@/shared/config/routes';
import { LayoutSign } from '@/shared/layouts/layout-sign/LayoutSign';
import { ErrorText } from '@/shared/ui/kit/ErrorText';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField';
import { LegalNotice } from '@/widgets/legal-links/LegalNotice';
import { PasswordInput } from '@/widgets/password-input/PasswordInput';

import { registerSchema, useRegister, type RegisterValues } from '@sportbot/api/entities/session';

import { ConsentRow } from './components/ConsentRow';

// Регистрация — порт pages/register. Токен выдаётся только после подтверждения почты — дальше ввод кода
const RegisterPage = () => {
  const registration = useRegister();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', lastName: '', email: '', password: '', consent: false },
  });

  const onSubmit = handleSubmit(({ name, lastName, ...credentials }) =>
    registration.mutate(
      // Пустые необязательные поля не отправляем: сервер ждёт либо строку, либо отсутствие ключа
      { ...credentials, ...(name && { name }), ...(lastName && { lastName }) },
      {
        onSuccess: ({ email }) => {
          router.push({ pathname: ROUTES.VERIFY_EMAIL, params: { email } });
        },
      },
    ),
  );

  return (
    <LayoutSign tab="register" lead="Первый подход" title="Старт">
      <View className="gap-4">
        <View className="flex-row gap-2">
          <Controller
            control={control}
            name="name"
            render={({ field: { value, onChange, onBlur } }) => (
              <SoftFieldBox label="Имя" error={errors.name?.message} className="min-w-0 flex-1">
                <SoftInput value={value} onChangeText={onChange} onBlur={onBlur} autoComplete="given-name" />
              </SoftFieldBox>
            )}
          />
          <Controller
            control={control}
            name="lastName"
            render={({ field: { value, onChange, onBlur } }) => (
              <SoftFieldBox label="Фамилия" error={errors.lastName?.message} className="min-w-0 flex-1">
                <SoftInput value={value} onChangeText={onChange} onBlur={onBlur} autoComplete="family-name" />
              </SoftFieldBox>
            )}
          />
        </View>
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
            <SoftFieldBox label="Пароль" hint="От 8 символов" error={errors.password?.message}>
              <PasswordInput value={value} onChangeText={onChange} onBlur={onBlur} autoComplete="new-password" />
            </SoftFieldBox>
          )}
        />
      </View>

      <View className="mt-5 gap-4">
        <Controller
          control={control}
          name="consent"
          render={({ field: { value, onChange } }) => (
            <View className="gap-2">
              <ConsentRow value={value} onValueChange={onChange} invalid={!!errors.consent}>
                <LegalNotice lead="Даю согласие на" />
              </ConsentRow>
              <ErrorText errors={errors.consent} />
            </View>
          )}
        />
        {registration.isError && <ErrorText>{getApiErrorMessage(registration.error)}</ErrorText>}
        <KeyButton icon={ArrowRight} loading={registration.isPending} onPress={onSubmit}>
          Создать аккаунт
        </KeyButton>
        <MessengerButtons />
      </View>
    </LayoutSign>
  );
};

export default RegisterPage;
