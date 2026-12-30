import { useEffect, useLayoutEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { FlatList, RefreshControl, type ScrollViewProps, StyleSheet, View } from 'react-native';
import { BlurTargetView } from 'expo-blur';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { withUniwind } from 'uniwind';

import { useScreenFocused } from '@/shared/lib/hooks/use-screen-focused';
import { cn } from '@/shared/lib/utils';
import { useRefresh } from '@/shared/sync/use-refresh';
import { CONTENT_MAX_WIDTH } from '@/shared/theme/tokens';

import { Glass } from './Glass';
import { RowCell } from './RowGroup';
import type { ScreenList } from './screen-list';
import { type BlurTarget, useScreenChrome } from './screen-chrome';

// Поле в фокусе само докручивается над клавиатурой. className доходят до стилей только через withUniwind
const AwareScroll = withUniwind(KeyboardAwareScrollView);

type ScreenProps<T> = {
  header?: ReactNode;
  /** Липкий низ: обычно StickyFooter с главным действием */
  footer?: ReactNode;
  /** Заливка стекла под футером, если на этом экране размытие должно быть заметнее общего */
  footerTone?: string;
  children: ReactNode;
  /**
   * Прокрутка экрана целиком (по умолчанию). false — экран сам решает скролл: длинные списки
   * (FlatList) не должны жить в общем ScrollView
   */
  scroll?: boolean;
  /**
   * Длинный список строк под children: рисуются только видимые. children становятся шапкой списка,
   * шапка экрана, футер и отступы — как при обычной прокрутке
   */
  list?: ScreenList<T>;
  /** Экран без нижнего меню (тренировка, онбординг): низ отступает от жестовой полосы сам */
  fullscreen?: boolean;
  /** Потянуть вниз — обновить данные экрана */
  refreshable?: boolean;
  /** Раскладка контента: отступы, gap */
  className?: string;
};

// Каркас экрана — порт shared/ui/kit/Screen.tsx: шапка под вырезом, контент, липкий низ.
// Шапка, низ и нижнее меню лежат поверх прокрутки матовым стеклом, как sticky во фронте: контент уходит под них
// и просвечивает размытым. Поэтому отступы контента — высоты этих полос, а их видно только после разметки.
// Отступы от выреза и жестовой полосы — через safe-area-context: их размер известен только в рантайме
export const Screen = <T,>({
  header,
  footer,
  footerTone,
  children,
  scroll = true,
  list,
  fullscreen,
  refreshable,
  className,
}: ScreenProps<T>) => {
  const insets = useSafeAreaInsets();
  const { navHeight, registerNavTarget } = useScreenChrome();
  const { refreshing, refresh } = useRefresh();
  const focused = useScreenFocused();
  const target: BlurTarget = useRef(null);
  const [headerHeight, setHeaderHeight] = useState(0);
  const [footerHeight, setFooterHeight] = useState(0);
  const headerRef = useRef<ComponentRef<typeof View>>(null);
  const footerRef = useRef<ComponentRef<typeof View>>(null);

  // onLayout приходит уже после первого кадра: контент успевал мелькнуть под шапкой и футером.
  // Здесь замер синхронный, дальше высоты держит onLayout
  useLayoutEffect(() => {
    headerRef.current?.measure((_x, _y, _width, height) => setHeaderHeight(height + insets.top));
    footerRef.current?.measure((_x, _y, _width, height) => setFooterHeight(height));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- только первый кадр
  }, []);

  // Меню одно на все разделы, а размывать ему нужно тот, что сейчас на виду
  useEffect(() => {
    if (!focused || !registerNavTarget) return;
    return registerNavTarget(target);
  }, [focused, registerNavTarget]);

  // Низ без футера и без меню упирается в жестовую полосу — отступаем от неё
  const bottom = fullscreen && !footer ? insets.bottom : 0;
  const top = header ? headerHeight : insets.top;
  // Высота футера — без полей под меню и жестовой полосой: их добавляем сами
  const end = bottom + (footer ? footerHeight + (fullscreen ? insets.bottom : 0) : 0) + navHeight;
  const content = cn('gap-8 pt-6 pb-8', className);

  const scrollProps = {
    contentContainerStyle: { paddingTop: top, paddingBottom: end },
    scrollIndicatorInsets: { top, bottom: end },
    keyboardShouldPersistTaps: 'handled' as const,
    // На разделах меню ползунок скрыт; на вложенных экранах остаётся
    showsVerticalScrollIndicator: !registerNavTarget,
    refreshControl: refreshable ? (
      <RefreshControl
        refreshing={refreshing}
        onRefresh={refresh}
        progressViewOffset={top}
        tintColorClassName="accent-primary"
        colorsClassName="accent-primary"
      />
    ) : undefined,
  };
  const bottomOffset = 32 + (footer ? footerHeight : 0);

  return (
    <View className="bg-background flex-1">
      <BlurTargetView ref={target} style={styles.fill}>
        {list ? (
          <FlatList
            {...scrollProps}
            style={styles.fill}
            data={list.data}
            keyExtractor={list.keyExtractor}
            initialNumToRender={12}
            renderScrollComponent={(props: ScrollViewProps) => <AwareScroll {...props} bottomOffset={bottomOffset} />}
            ListHeaderComponent={
              <View className={cn('w-full self-center', content, children ? 'pb-3' : 'pb-0')} style={styles.column}>
                {children}
              </View>
            }
            renderItem={({ item, index }) => (
              <View className="px-gutter w-full self-center" style={styles.column}>
                <RowCell first={index === 0} last={index === list.data.length - 1}>
                  {list.renderRow(item)}
                </RowCell>
              </View>
            )}
            ListFooterComponent={
              <View className="px-gutter w-full self-center pt-3 pb-8" style={styles.column}>
                {list.footer}
              </View>
            }
          />
        ) : scroll ? (
          <AwareScroll {...scrollProps} className="flex-1" bottomOffset={bottomOffset}>
            <View className={cn('w-full self-center', content)} style={styles.column}>
              {children}
            </View>
          </AwareScroll>
        ) : (
          <View className="flex-1" style={{ paddingTop: top, paddingBottom: end }}>
            <View className={cn('w-full flex-1 self-center', content)} style={styles.column}>
              {children}
            </View>
          </View>
        )}
      </BlurTargetView>
      {header ? (
        <Glass
          target={target}
          tone="bg-background/90"
          className="absolute inset-x-0 top-0"
          style={{ paddingTop: insets.top }}
          onLayout={(event) => setHeaderHeight(event.nativeEvent.layout.height)}
        >
          <View ref={headerRef} collapsable={false} className="w-full self-center" style={styles.column}>
            {header}
          </View>
        </Glass>
      ) : scroll || list ? (
        // Без шапки контент при прокрутке уезжал бы прямо под часы и значки системы
        <Glass
          target={target}
          tone="bg-background/90"
          pointerEvents="none"
          className="absolute inset-x-0 top-0"
          style={{ height: insets.top }}
        />
      ) : null}
      {footer ? (
        // Меню — остров с полями по бокам: подложка футера идёт до низа, иначе вокруг него проезжал бы контент
        <Glass
          target={target}
          tone={footerTone}
          // Свой тон футера задают ради заметного размытия — его оставляем и на Android
          blurOnAndroid={!!footerTone}
          className="absolute inset-x-0 bottom-0"
          style={{ paddingBottom: navHeight + (fullscreen ? insets.bottom : 0) }}
        >
          <View
            ref={footerRef}
            className="w-full self-center"
            style={styles.column}
            onLayout={(event) => setFooterHeight(event.nativeEvent.layout.height)}
          >
            {footer}
          </View>
        </Glass>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({ fill: { flex: 1 }, column: { maxWidth: CONTENT_MAX_WIDTH } });

type StickyFooterProps = { children?: ReactNode; className?: string };

// Главное действие у большого пальца: прилипает к низу экрана или над нижним меню, фон — стекло Screen.
// Кнопки — размера lg, прижаты вправо
export const StickyFooter = ({ children, className }: StickyFooterProps) => (
  <View
    className={cn(
      'border-border px-gutter flex-row flex-wrap items-center justify-end gap-2 border-t-[1.5px] pt-3 pb-4',
      className,
    )}
  >
    {children}
  </View>
);
