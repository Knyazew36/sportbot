import { View } from 'react-native';
import { ChevronRight, type LucideIcon } from 'lucide-react-native';

import { cn } from '@/shared/lib/utils';

import { CountDot } from './CountDot';
import { Icon } from './Icon';
import { Tile } from './Tile';
import type { PressTarget } from './to';
import { Text, Title } from './Typography';

type NavTileProps = PressTarget & {
  icon: LucideIcon;
  title: string;
  summary?: string;
  badge?: number;
  /** Состояние, о котором стоит помнить: подсвеченная плитка */
  marked?: boolean;
  /** tile — для сетки в две колонки (каждой обёртке flex-1), row — на всю ширину */
  layout?: 'tile' | 'row';
  className?: string;
};

// Плитка-переход в раздел: профиль, меню разделов
export const NavTile = ({ icon, title, summary, to, onPress, badge = 0, marked, layout = 'tile', className }: NavTileProps) => {
  const row = layout === 'row';
  return (
    <Tile
      tone={marked ? 'accent' : 'sheet'}
      to={to}
      onPress={onPress}
      className={cn('gap-3', row ? 'w-full flex-row items-center' : 'min-h-[116px] items-start justify-between', className)}
    >
      <View className={cn('size-10 shrink-0 items-center justify-center rounded-full', marked ? 'bg-sb-blue' : 'bg-sb-ink/6')}>
        <Icon as={icon} className={cn('size-[18px]', marked ? 'text-sb-paper' : 'text-sb-ink')} />
      </View>
      <View className={cn('min-w-0 gap-1', row ? 'flex-1' : 'self-stretch')}>
        <Title size="sm" className="text-sb-ink">
          {title}
        </Title>
        {summary ? (
          <Text size="xs" numberOfLines={2} className={marked ? 'text-sb-blue' : 'text-sb-ink/55'}>
            {summary}
          </Text>
        ) : null}
      </View>
      <CountDot count={badge} className={row ? undefined : 'absolute top-4 right-4'} />
      {row ? <Icon as={ChevronRight} className="size-5 shrink-0 text-sb-ink/35" /> : null}
    </Tile>
  );
};
