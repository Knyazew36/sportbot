import { zodResolver } from '@hookform/resolvers/zod';
import { Check, LockKeyhole } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { toast } from '@/shared/ui/kit/toast';

import { getApiErrorMessage } from '@/shared/api';
import { ROUTES } from '@/shared/config/routes';
import { LayoutAuth } from '@/shared/layouts/layout-auth/LayoutAuth';
import { ErrorText } from '@/shared/ui/kit/ErrorText';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField';
import { CodeInput } from '@/widgets/code-input/CodeInput';
import { PasswordInput } from '@/widgets/password-input/PasswordInput';

import {
  CODE_LENGTH,
  resetPasswordSchema,
  useResetPassword,
  type ResetPasswordValues,
} from '@sportbot/api/entities/session';

// Сброс пароля, шаг 2 — порт pages/reset-password. Сброс токен не выдаёт — входим заново с новым паролем
const ResetPasswordPage = () => {
  const { email: paramEmail } = useLocalSearchParams<{ email?: string }>();
  const reset = useResetPassword();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email: paramEmail ?? '', code: '', newPassword: '' },
  });

  const onSubmit = handleSubmit((values) =>
    reset.mutate(values, {
      onSuccess: ({ message }) => {
        toast.success(message);
        router.push({ pathname: ROUTES.LOGIN, params: { email: values.email } });
      },
    }),
  );

  return (
    <LayoutAuth
      title="Новый пароль"
      icon={LockKeyhole}
      lead="Почти готово"
      description="Введите код из письма и придумайте новый пароль."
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
                editable={!paramEmail}
                autoComplete="email"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </SoftFieldBox>
          )}
        />
        <Controller
          control={control}
          name="code"
          render={({ field: { value, onChange, onBlur } }) => (
            <CodeInput value={value} onChange={onChange} onBlur={onBlur} length={CODE_LENGTH} error={errors.code} />
          )}
        />
        <Controller
          control={control}
          name="newPassword"
          render={({ field: { value, onChange, onBlur } }) => (
            <SoftFieldBox label="Новый пароль" hint="Не короче 8 символов" error={errors.newPassword?.message}>
              <PasswordInput value={value} onChangeText={onChange} onBlur={onBlur} autoComplete="new-password" />
            </SoftFieldBox>
          )}
        />
        {reset.isError && <ErrorText>{getApiErrorMessage(reset.error)}</ErrorText>}
        <KeyButton icon={Check} loading={reset.isPending} onPress={onSubmit}>
          Сменить пароль
        </KeyButton>
      </View>
    </LayoutAuth>
  );
};

export default ResetPasswordPage;
