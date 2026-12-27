import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { ImageOff, type LucideIcon } from 'lucide-react-native';

import { haptic } from '@/shared/lib/haptics';
import { cn } from '@/shared/lib/utils';

import { Icon } from './Icon';
import { Image } from './Image';
import { PRESS } from './press';
import { Pressable } from './Pressable';
import { Text } from './Typography';

type MediaTileProps = {
  src: string | null;
  alt: string;
  /** thumb — миниатюра строки, cover — крупная картинка карточки во всю ширину */
  size?: 'thumb' | 'cover';
  /** Соотношение сторон крупной картинки */
  ratio?: 'wide' | 'square';
  /** Знак заглушки */
  icon?: LucideIcon;
  /** Подпись заглушки на крупной картинке */
  emptyLabel?: string;
  /** Метка в углу крупной картинки */
  badge?: ReactNode;
  /** Нажатие по картинке: открыть на весь экран. Без картинки не нажимается */
  onPress?: () => void;
  accessibilityLabel?: string;
  className?: string;
};

// Картинка в скруглённой плитке; без картинки — тихая заглушка со знаком, а не пустое место
export const MediaTile = ({
  src,
  alt,
  size = 'thumb',
  ratio = 'wide',
  icon = ImageOff,
  emptyLabel,
  badge,
  onPress,
  accessibilityLabel,
  className,
}: MediaTileProps) => {
  // Помним битый адрес, а не флаг: новая картинка на том же месте должна показаться
  const [failed, setFailed] = useState<string | null>(null);
  const image = src && src !== failed ? src : null;
  const thumb = size === 'thumb';

  const classes = cn(
    'shrink-0 overflow-hidden',
    thumb ? 'rounded-field size-12' : cn('rounded-tile w-full', ratio === 'square' ? 'aspect-square' : 'aspect-[4/3]'),
    // Рисунки справочника сделаны на белом листе — подложка белая и в тёмной теме
    image ? 'bg-white' : 'bg-sb-ink/6',
    className,
  );

  const content = (
    <>
      {image ? (
        <Image
          source={image}
          accessibilityLabel={alt}
          contentFit="cover"
          transition={150}
          className="size-full"
          onError={() => setFailed(image)}
        />
      ) : (
        <View accessibilityLabel={alt} className="size-full items-center justify-center gap-2 px-3">
          <View className={cn('items-center justify-center rounded-full', !thumb && 'bg-sb-ink/6 size-14')}>
            <Icon as={icon} className={cn('text-sb-ink opacity-55', thumb ? 'size-[18px]' : 'size-6')} />
          </View>
          {!thumb && emptyLabel ? (
            <Text size="xs" className="text-center text-sb-ink/55">
              {emptyLabel}
            </Text>
          ) : null}
        </View>
      )}
      {!thumb && badge ? <View className="absolute bottom-2 left-2">{badge}</View> : null}
    </>
  );

  if (onPress && image) {
    return (
      <Pressable
        accessibilityRole="imagebutton"
        accessibilityLabel={accessibilityLabel ?? alt}
        onPress={() => {
          haptic.tap();
          onPress();
        }}
        className={cn(classes, PRESS)}
      >
        {content}
      </Pressable>
    );
  }

  return <View className={classes}>{content}</View>;
};
