import { zodResolver } from '@hookform/resolvers/zod';
import { Check, MailCheck } from 'lucide-react-native';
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

import {
  CODE_LENGTH,
  useResendVerification,
  useVerifyEmail,
  verifyEmailSchema,
  type VerifyEmailValues,
} from '@sportbot/api/entities/session';

// Подтверждение почты — порт pages/verify-email. Единственный момент выдачи токена новому аккаунту:
// после успеха гвард (auth) сам уводит на «Сегодня»
const VerifyEmailPage = () => {
  const { email: paramEmail } = useLocalSearchParams<{ email?: string }>();
  const verify = useVerifyEmail();
  const resend = useResendVerification();

  const {
    control,
    handleSubmit,
    getValues,
    trigger,
    formState: { errors },
  } = useForm<VerifyEmailValues>({
    resolver: zodResolver(verifyEmailSchema),
    defaultValues: { email: paramEmail ?? '', code: '' },
  });

  const onSubmit = handleSubmit((values) => verify.mutate(values));

  const onResend = async () => {
    if (!(await trigger('email'))) return;
    resend.mutate(getValues('email'), {
      onSuccess: ({ message }) => toast.success(message),
      onError: (error) => toast.error(getApiErrorMessage(error)),
    });
  };

  return (
    <LayoutAuth
      title="Подтверждение почты"
      icon={MailCheck}
      lead="Последний шаг"
      description="Мы отправили письмо с 6-значным кодом. Введите его, чтобы войти."
      footer={
        <SoftButton variant="ghost" onPress={() => router.push(ROUTES.LOGIN)}>
          Вернуться ко входу
        </SoftButton>
      }
    >
      <View className="gap-4">
        {/* Email известен после регистрации или входа; при прямом заходе на экран его нужно ввести */}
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
        {verify.isError && <ErrorText>{getApiErrorMessage(verify.error)}</ErrorText>}
        <KeyButton icon={Check} loading={verify.isPending} onPress={onSubmit}>
          Подтвердить
        </KeyButton>
        <SoftButton variant="tonal" loading={resend.isPending} onPress={() => void onResend()}>
          Отправить код ещё раз
        </SoftButton>
      </View>
    </LayoutAuth>
  );
};

export default VerifyEmailPage;
