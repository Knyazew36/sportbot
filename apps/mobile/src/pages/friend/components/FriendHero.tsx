import { View } from 'react-native';
import { Pause } from 'lucide-react-native';

import type { FriendProfile } from '@sportbot/api/entities/social';

import { toAssetUrl } from '@/shared/api';
import { formatDate } from '@/shared/lib/format';
import { Icon } from '@/shared/ui/kit/Icon';
import { PersonAvatar } from '@/shared/ui/kit/PersonAvatar';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';

// Друг одной плиткой; пауза — только статусом, без причин (frontend-tz, 13.6)
export const FriendHero = ({ friend }: { friend: FriendProfile }) => (
  <View className="px-gutter">
    <Tile className="flex-row items-center gap-4">
      <PersonAvatar name={friend.displayName} src={toAssetUrl(friend.avatarUrl)} tone="accent" size="lg" />
      <View className="min-w-0 flex-1 gap-1">
        <Title size="2xl" accessibilityRole="header" className="text-sb-ink">
          {friend.displayName}
        </Title>
        {friend.paused ? (
          <View className="flex-row items-center gap-1.5">
            <Icon as={Pause} className="text-sb-ink/55 size-4" />
            <Text size="xs" className="text-sb-ink/55 min-w-0 flex-1">
              {`на паузе ${friend.pauseEndDate ? `до ${formatDate(friend.pauseEndDate, 'd MMMM')}` : 'до отмены'}`}
            </Text>
          </View>
        ) : null}
      </View>
    </Tile>
  </View>
);
