import { View } from 'react-native';

import { MESSENGER_LABEL, useLinkState } from '@sportbot/api/entities/link';
import { type Profile, useAvatarFromMessenger, useRemoveAvatar } from '@sportbot/api/entities/profile';

import { toAssetUrl } from '@/shared/api';
import { useOnlineAction } from '@/shared/lib/hooks/use-online-action';
import { PersonAvatar } from '@/shared/ui/kit/PersonAvatar';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { Tile } from '@/shared/ui/kit/Tile';

// Фото — порт pages/me-section/components/PhotoSection.tsx: сменить — камерой на карточке профиля,
// здесь — убрать или забрать из мессенджера
export const PhotoSection = ({ profile, title }: { profile: Profile; title?: string }) => {
  const links = useLinkState();
  const remove = useRemoveAvatar();
  const fromMessenger = useAvatarFromMessenger();
  const linked = links.data?.linked ?? [];
  const net = useOnlineAction();

  return (
    <SoftSection title={title}>
      <Tile className="flex-row items-center gap-4">
        <PersonAvatar name={profile.displayName} src={toAssetUrl(profile.avatarUrl)} tone="accent" size="lg" />
        <View className="min-w-0 flex-1 flex-row flex-wrap gap-2">
          {profile.avatarUrl ? (
            <SoftButton
              variant="tonal"
              size="sm"
              icon={net.icon()}
              accessibilityLabel={net.label('Убрать фото')}
              loading={remove.isPending}
              disabled={net.disabled}
              onPress={() => remove.mutate()}
            >
              Убрать фото
            </SoftButton>
          ) : (
            // Фото нет — сам убрал или в мессенджере его не нашлось при входе: предлагаем забрать оттуда
            linked.map((m) => (
              <SoftButton
                key={m}
                variant="tonal"
                size="sm"
                icon={net.icon()}
                accessibilityLabel={net.label(`Взять фото из ${MESSENGER_LABEL[m]}`)}
                disabled={fromMessenger.isPending || net.disabled}
                onPress={() => fromMessenger.mutate(m)}
              >
                {`Взять фото из ${MESSENGER_LABEL[m]}`}
              </SoftButton>
            ))
          )}
        </View>
      </Tile>
    </SoftSection>
  );
};
