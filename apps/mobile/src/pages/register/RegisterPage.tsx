import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';
import { router } from 'expo-router';

import { getApiErrorMessage } from '@/shared/api';
import { ROUTES } from '@/shared/config/routes';
import { LayoutSign } from '@/shared/layouts/layout-sign/LayoutSign';
import { Button } from '@/shared/ui/kit/Button';
import { CheckRow } from '@/shared/ui/kit/CheckRow';
import { ErrorText } from '@/shared/ui/kit/ErrorText';
import { FormCell, FormRow, FormSheet } from '@/shared/ui/kit/FormSheet';
import { LegalNotice } from '@/widgets/legal-links/LegalNotice';

import { registerSchema, useRegister, type RegisterValues } from '@sportbot/api/entities/session';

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
    <LayoutSign tab="register" lead="первый подход —" title="Старт">
      <FormSheet>
        <FormRow>
          <Controller
            control={control}
            name="name"
            render={({ field: { value, onChange, onBlur } }) => (
              <FormCell
                label="Имя"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                autoComplete="given-name"
                error={errors.name}
              />
            )}
          />
          <Controller
            control={control}
            name="lastName"
            render={({ field: { value, onChange, onBlur } }) => (
              <FormCell
                label="Фамилия"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                autoComplete="family-name"
                error={errors.lastName}
              />
            )}
          />
        </FormRow>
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
              label="Пароль · от 8 символов"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              secureTextEntry
              autoComplete="new-password"
              autoCapitalize="none"
              error={errors.password}
            />
          )}
        />
      </FormSheet>

      <View className="mt-5 gap-4">
        <Controller
          control={control}
          name="consent"
          render={({ field: { value, onChange } }) => (
            <View className="gap-2">
              <CheckRow
                value={value}
                onValueChange={onChange}
                invalid={!!errors.consent}
                accessibilityLabel="Согласие на обработку данных и правила"
              >
                <LegalNotice lead="Даю согласие на" />
              </CheckRow>
              <ErrorText errors={errors.consent} />
            </View>
          )}
        />
        {registration.isError && <ErrorText>{getApiErrorMessage(registration.error)}</ErrorText>}
        <Button size="lg" block spread iconRight={ArrowRight} loading={registration.isPending} onPress={onSubmit}>
          Создать аккаунт
        </Button>
      </View>
    </LayoutSign>
  );
};

export default RegisterPage;
