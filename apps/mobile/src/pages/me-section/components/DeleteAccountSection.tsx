import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Trash2 } from 'lucide-react-native';
import { View } from 'react-native';

import {
  deleteAccountSchema,
  useDeleteAccount,
  useMe,
  type DeleteAccountInput,
  type DeleteAccountValues,
} from '@sportbot/api/entities/session';

import { applyFieldErrors } from '@/shared/lib/form';
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftFieldBox } from '@/shared/ui/kit/SoftField';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';
import { PasswordInput } from '@/widgets/password-input/PasswordInput';

import { ERASED, KEPT } from '../model/delete-account';

const Fate = ({ title, items, danger }: { title: string; items: readonly string[]; danger?: boolean }) => (
  <View className="gap-1.5">
    <Title size="sm" className={danger ? 'text-sb-danger' : undefined}>
      {title}
    </Title>
    {items.map((item) => (
      <Text key={item} size="sm" className="text-sb-ink/70">
        {`• ${item}`}
      </Text>
    ))}
  </View>
);

// Удаление аккаунта — обязательно для App Store (MOBILE_TZ.md, этап 1). Порт DeleteAccount из pages/profile.
// Слово «удалить» сервер требует как защиту от случайного вызова — его даёт диалог подтверждения
export const DeleteAccountSection = ({ title }: { title?: string }) => {
  const remove = useDeleteAccount();
  // Пароль задан у входа по email — без него сервер не удалит
  const hasPassword = !!useMe().data?.email;

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<DeleteAccountInput, unknown, DeleteAccountValues>({
    resolver: zodResolver(deleteAccountSchema),
    defaultValues: { currentPassword: '' },
  });

  // Неверный пароль (422) — под полем; диалог при ошибке остаётся открытым
  const confirm = handleSubmit(({ currentPassword }) =>
    remove.mutateAsync({ confirmation: 'удалить', currentPassword }).catch((error: unknown) => {
      applyFieldErrors(error, setError);
      throw error;
    }),
  );

  return (
    <SoftSection title={title}>
      <Tile className="gap-4">
        <Fate danger title="Сотрётся" items={ERASED} />
        <Fate title="Останется" items={KEPT} />
        {hasPassword && (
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
        <ConfirmAction
          trigger={<SoftButton variant="danger" icon={Trash2} />}
          title="Удалить все данные?"
          description="Это не отменить. После удаления приложение начнётся с первого запуска."
          confirmLabel="Удалить навсегда"
          onConfirm={() => confirm()}
        >
          Удалить аккаунт
        </ConfirmAction>
      </Tile>
    </SoftSection>
  );
};
