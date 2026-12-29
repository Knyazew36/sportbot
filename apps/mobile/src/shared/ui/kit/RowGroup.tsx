import { Children, isValidElement, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { ChevronRight, type LucideIcon } from 'lucide-react-native';

import { cn } from '@/shared/lib/utils';

import { Icon } from './Icon';
import { PRESS } from './press';
import { Pressable } from './Pressable';
import { RowDividerContext, useRowDivider } from './row-divider';
import { isPressable, pressTarget, type PressTarget } from './to';
import { TextClassContext, Title } from './Typography';
import { Label } from './label';

type RowGroupProps = {
  title?: string;
  /** Строки Row */
  children: ReactNode;
  className?: string;
};

// Список строк в мягкой плитке: настройки, упражнения, друзья — вместо строк между линейками.
// :first-child в RN нет — о том, нужна ли линейка сверху, строке говорит контекст
export const RowGroup = ({ title, children, className }: RowGroupProps) => (
  <View className={cn('gap-2.5', className)}>
    {title ? (
      <Title size="md" accessibilityRole="header" className="px-2 text-sb-ink">
        {title}
      </Title>
    ) : null}
    <View className="bg-sb-sheet rounded-tile overflow-hidden">
      <TextClassContext.Provider value="text-sb-ink">
        {Children.toArray(children).map((child, index) => (
          <RowDividerContext.Provider key={isValidElement(child) ? child.key : index} value={index > 0}>
            {child}
          </RowDividerContext.Provider>
        ))}
      </TextClassContext.Provider>
    </View>
  </View>
);

type RowCellProps = { first: boolean; last: boolean; children: ReactNode };

// Та же плитка, что RowGroup, по одной строке: в FlatList общей обёртки у строк нет
export const RowCell = ({ first, last, children }: RowCellProps) => (
  <View className={cn('bg-sb-sheet overflow-hidden', first && 'rounded-t-tile', last && 'rounded-b-tile')}>
    <TextClassContext.Provider value="text-sb-ink">
      <RowDividerContext.Provider value={!first}>{children}</RowDividerContext.Provider>
    </TextClassContext.Provider>
  </View>
);

const ICON_TONE = {
  default: { box: 'bg-sb-ink/6', icon: 'text-sb-ink' },
  danger: { box: 'bg-sb-danger/10', icon: 'text-sb-danger' },
  accent: { box: 'bg-sb-blue', icon: 'text-sb-paper' },
  gold: { box: 'bg-sb-gold-tint', icon: 'text-sb-gold' },
  fast: { box: 'bg-sb-fast', icon: 'text-sb-paper' },
} as const;

// Тон, у которого вторая строка говорит цветом знака, а не приглушённо
const META_TONE: Partial<Record<keyof typeof ICON_TONE, string>> = { accent: 'text-sb-blue', fast: 'text-sb-fast' };

type RowProps = PressTarget & {
  title: ReactNode;
  /** Вторая строка, приглушённо */
  meta?: ReactNode;
  /** Свой знак слева: номер, аватар, миниатюра */
  lead?: ReactNode;
  /** Иконка в круге слева, если не задан lead */
  icon?: LucideIcon;
  /** Значение, бейдж или свитч справа */
  trail?: ReactNode;
  /** Шеврон справа. По умолчанию есть у нажимаемой строки без trail */
  chevron?: boolean;
  /** accent — состояние, о котором стоит помнить (пауза); gold — «спасибо» звёздами; fast — accent в цвете голодания */
  tone?: keyof typeof ICON_TONE;
  disabled?: boolean;
  /** Строка того, что идёт сейчас: для скринридера */
  current?: boolean;
  /** Дополнительное содержимое под строкой: предупреждения, кнопки */
  children?: ReactNode;
  className?: string;
};

// Строка внутри RowGroup. Кнопки в trail и children остаются отдельными целями: нажатие достаётся им,
// а не строке. htmlFor фронта нет — строке со свитчем передают onPress, переключающий значение
export const Row = ({
  title,
  meta,
  lead,
  icon,
  trail,
  to,
  onPress,
  chevron,
  tone = 'default',
  disabled,
  current,
  children,
  className,
}: RowProps) => {
  const divider = useRowDivider();
  const target = isPressable({ to, onPress });
  const showChevron = chevron ?? (target && trail === undefined);
  const hasLead = lead != null || Boolean(icon);
  const classes = cn('min-h-14 flex-row items-center gap-3 px-4 py-3', disabled && 'opacity-40', className);

  const content = (
    <>
      {divider ? (
        <View
          className="bg-sb-ink/10 absolute top-0 right-0"
          style={{ left: hasLead ? 68 : 16, height: StyleSheet.hairlineWidth }}
        />
      ) : null}
      {hasLead ? (
        <View className="min-h-10 min-w-10 shrink-0 items-center justify-center">
          {lead ??
            (icon ? (
              <View className={cn('size-10 items-center justify-center rounded-full', ICON_TONE[tone].box)}>
                <Icon as={icon} className={cn('size-[18px]', ICON_TONE[tone].icon)} />
              </View>
            ) : null)}
        </View>
      ) : null}
      <View className="min-w-0 flex-1 gap-1">
        <Label size="lg" className={cn('font-sans-medium', tone === 'danger' ? 'text-sb-danger' : 'text-sb-ink')}>
          {title}
        </Label>
        <Label size="xs" className={META_TONE[tone] ?? 'text-sb-ink/55'}>
          {meta}
        </Label>
        {children ? <View className="mt-1 items-start">{children}</View> : null}
      </View>
      {trail != null ? (
        <View className="shrink-0 flex-row items-center gap-2">
          <Label size="sm" className="text-sb-ink/55">
            {trail}
          </Label>
        </View>
      ) : null}
      {showChevron ? <Icon as={ChevronRight} className="size-5 shrink-0 text-sb-ink/35" /> : null}
    </>
  );

  return target && !disabled ? (
    <Pressable
      accessibilityRole={to ? 'link' : 'button'}
      accessibilityState={{ selected: current }}
      onPress={pressTarget({ to, onPress })}
      className={cn(classes, PRESS)}
    >
      {content}
    </Pressable>
  ) : (
    <View className={classes}>{content}</View>
  );
};
