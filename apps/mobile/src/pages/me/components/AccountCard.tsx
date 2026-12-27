import { View } from 'react-native';
import { Camera, Check } from 'lucide-react-native';

import { MESSENGER_LABEL, useLinkState } from '@sportbot/api/entities/link';
import type { Profile } from '@sportbot/api/entities/profile';
import { useSportUser } from '@sportbot/api/entities/sport-user';

import { toAssetUrl } from '@/shared/api';
import { Icon } from '@/shared/ui/kit/Icon';
import { PersonAvatar } from '@/shared/ui/kit/PersonAvatar';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';

import { usePickAvatar } from '../model/use-pick-avatar';

const ROLE = { MALE: 'спортсмен', FEMALE: 'спортсменка' } as const;

// Камера поверх фото — сменить; при первом входе фото берётся из мессенджера
const CardPhoto = ({ profile }: { profile: Profile }) => {
  const avatar = usePickAvatar();

  return (
    <View className="shrink-0">
      <PersonAvatar name={profile.displayName} src={toAssetUrl(profile.avatarUrl)} tone="accent" size="xl" />
      <View className="absolute -right-2 -bottom-1">
        <SoftButton
          variant="paper"
          size="icon-sm"
          icon={Camera}
          accessibilityLabel={profile.avatarUrl ? 'Сменить фото' : 'Загрузить фото'}
          loading={avatar.pending}
          onPress={() => void avatar.pick()}
        />
      </View>
    </View>
  );
};

// Кто ты в Спортботе одним взглядом: фото, имя и где на связи
export const AccountCard = ({ profile }: { profile: Profile }) => {
  const me = useSportUser();
  const links = useLinkState();
  const linked = links.data?.linked ?? [];
  const about = [profile.gender && ROLE[profile.gender], me.data && `участник № ${me.data.userId}`]
    .filter(Boolean)
    .join(', ');

  return (
    <View className="px-gutter">
      <Tile className="flex-row items-center gap-5">
        <CardPhoto profile={profile} />
        <View className="min-w-0 flex-1 gap-1.5">
          <Title size="2xl" accessibilityRole="header" className="text-sb-ink">
            {profile.displayName}
          </Title>
          {about ? (
            <Text size="xs" className="text-sb-ink/55">
              {about}
            </Text>
          ) : null}
          {linked.length > 0 && (
            <View className="flex-row items-center gap-1.5">
              <Icon as={Check} className="text-sb-blue size-4 shrink-0" />
              <Text size="xs" medium className="text-sb-ink min-w-0 flex-1">
                на связи: {linked.map((m) => MESSENGER_LABEL[m]).join(', ')}
              </Text>
            </View>
          )}
        </View>
      </Tile>
    </View>
  );
};
