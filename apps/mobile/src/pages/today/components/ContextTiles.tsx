import { View } from 'react-native';

import { useFriends } from '@sportbot/api/entities/social';
import { useMuscleLoad } from '@/shared/local/entities/stats';

import { toAssetUrl, useIsGuest } from '@/shared/api';
import { routeHref, ROUTES } from '@/shared/config/routes';
import { capitalize } from '@/shared/lib/format';
import { cn } from '@/shared/lib/utils';
import { PersonAvatar } from '@/shared/ui/kit/PersonAvatar';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';

const AVATARS = 3;
const MUSCLES = 2;
// Плитки в ряд делят ширину поровну; одна — на всю: половина с пустым соседом выглядит как поломка
const TILE = 'min-h-[132px] grow justify-between gap-3';

type Friend = NonNullable<ReturnType<typeof useFriends>['data']>[number];

const Tiles = ({ trained }: { trained: Friend[] }) => {
  const load = useMuscleLoad(2);
  const forgotten = load.data?.filter((m) => m.forgotten).map((m) => m.name.toLowerCase()) ?? [];
  const [first] = trained;
  if (!forgotten.length && !first) return null;

  const rest = forgotten.length - MUSCLES;

  return (
    <View className="px-gutter flex-row items-stretch gap-2.5">
      {forgotten.length > 0 && (
        <View className="min-w-0 flex-1">
          <Tile to={routeHref(ROUTES.STATS, { tab: 'muscles' })} className={TILE}>
            <Text size="xs" className="text-sb-ink/55">
              Давно не было
            </Text>
            <View className="gap-0.5">
              <Title size="lg">
                {capitalize(forgotten.slice(0, MUSCLES).join(', '))}
                {rest > 0 && ` и ещё ${rest}`}
              </Title>
              <Text size="xs" className="text-sb-ink/55">
                2 недели без нагрузки
              </Text>
            </View>
          </Tile>
        </View>
      )}
      {first && (
        <View className="min-w-0 flex-1">
          <Tile to={routeHref(ROUTES.ME_SECTION, { section: 'friends' })} className={TILE}>
            <View className="flex-row">
              {trained.slice(0, AVATARS).map((f, i) => (
                <PersonAvatar
                  key={f.id}
                  name={f.displayName}
                  src={toAssetUrl(f.avatarUrl)}
                  size="sm"
                  className={cn('border-sb-sheet border-2', i > 0 && '-ml-2')}
                />
              ))}
            </View>
            <Text size="sm" medium>
              {trained.length > 1
                ? `${first.displayName} и ещё ${trained.length - 1} уже потренировались`
                : `${first.displayName} сегодня с тренировкой`}
            </Text>
          </Tile>
        </View>
      )}
    </View>
  );
};

const WithFriends = () => {
  const friends = useFriends();
  return <Tiles trained={friends.data?.filter((f) => f.trainedToday) ?? []} />;
};

// Подсказки тише карточки дня: забытые мышцы и друзья. Нечего сказать — плитки нет.
// Гостю друзей взять неоткуда — запрос не уходит
export const ContextTiles = () => (useIsGuest() ? <Tiles trained={[]} /> : <WithFriends />);
