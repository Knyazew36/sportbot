import { zodResolver } from '@hookform/resolvers/zod';
import { Unlink } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';

import {
  type LinkState,
  type UnlinkEmailInput,
  unlinkEmailSchema,
  type UnlinkEmailValues,
  useUnlinkEmail,
} from '@sportbot/api/entities/link';

import { getAccessToken } from '@/shared/api';
import { applyFieldErrors } from '@/shared/lib/form';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftFieldBox } from '@/shared/ui/kit/SoftField';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';
import { PasswordInput } from '@/widgets/password-input/PasswordInput';

import { clearLinkDraft } from '../lib/link-draft';

type UnlinkEmailProps = {
  email: NonNullable<LinkState['email']>;
  canUnlink: boolean;
  onDone: () => void;
};

// Отвязка с подтверждением: что случится и, если вход по токену, текущий пароль
export const UnlinkEmail = ({ email, canUnlink, onDone }: UnlinkEmailProps) => {
  const unlink = useUnlinkEmail();
  // Вход по данным мессенджера сам доказывает владение — пароль сервер спрашивает только с токеном
  const needsPassword = email.hasPassword && !!getAccessToken();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<UnlinkEmailInput, unknown, UnlinkEmailValues>({
    resolver: zodResolver(unlinkEmailSchema(needsPassword)),
    defaultValues: { currentPassword: '' },
  });

  const submit = handleSubmit((values) =>
    unlink
      .mutateAsync(values)
      .then(() => {
        clearLinkDraft();
        onDone();
      })
      .catch((error) => applyFieldErrors(error, setError)),
  );

  if (!canUnlink)
    return (
      <SoftSection>
        <Tile className="gap-2">
          <Title size="lg">{email.address}</Title>
          <Text size="sm" className="text-sb-ink/70">
            Это единственный способ входа. Сначала привяжи мессенджер.
          </Text>
        </Tile>
      </SoftSection>
    );

  return (
    <SoftSection>
      <Tile className="gap-4">
        <View className="gap-2">
          <Title size="lg">{email.address}</Title>
          <Text size="sm" className="text-sb-ink/70">
            Войти по почте больше не получится. Остальные устройства, где вход был по почте, выйдут из аккаунта.
          </Text>
        </View>
        {needsPassword && (
          <Controller
            control={control}
            name="currentPassword"
            render={({ field: { value, onChange, onBlur } }) => (
              <SoftFieldBox label="Текущий пароль" error={errors.currentPassword?.message}>
                <PasswordInput value={value} onChangeText={onChange} onBlur={onBlur} autoComplete="current-password" />
              </SoftFieldBox>
            )}
          />
        )}
        <SoftButton variant="danger" size="lg" icon={Unlink} loading={unlink.isPending} onPress={() => void submit()}>
          Отвязать почту
        </SoftButton>
      </Tile>
    </SoftSection>
  );
};
