import { type RefObject, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeOut,
  FadeOutDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Undo2 } from 'lucide-react-native';

import { CONTENT_MAX_WIDTH } from '@/shared/theme/tokens';

import { SoftButton } from './SoftButton';
import { Text } from './Typography';
import { SLIDE } from './motion';
import { undoBar, type UndoItem } from './undo-bar';

/** Смахнули дальше — плашка уходит без отмены */
const SWIPE_AWAY = 80;

type UndoBarProps = {
  /** Отступ от низа экрана: над нижним меню или над жестовой полосой — решает оболочка */
  bottom: number;
};

// Отмена последней правки — порт shared/ui/kit/UndoBar.tsx: чернильная плитка у большого пальца, над нижним меню.
// Снизу тает дорожка — видно, сколько осталось до отправки. Подключается один раз в оболочке; показывают через undoBar.show
export const UndoBar = ({ bottom }: UndoBarProps) => {
  const item = useSyncExternalStore(undoBar.subscribe, undoBar.get);
  const still = useReducedMotion();
  // Смахивание, начатое на «Отменить», заканчивается нажатием на неё — без флага плашка отменяла правку, а не уходила
  const swiped = useRef(false);

  return (
    <View pointerEvents="box-none" className="absolute inset-x-0 z-50 items-center" style={{ bottom }}>
      {item ? (
        <Animated.View
          key={item.id}
          className="px-gutter w-full"
          style={{ maxWidth: CONTENT_MAX_WIDTH }}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          entering={still ? FadeIn.duration(150) : FadeInDown.duration(SLIDE.duration).easing(SLIDE.easing)}
          exiting={still ? FadeOut.duration(150) : FadeOutDown.duration(180)}
        >
          <Swipeable id={item.id} enabled={!still} swiped={swiped}>
            <Plate item={item} swiped={swiped} />
          </Swipeable>
        </Animated.View>
      ) : null}
    </View>
  );
};

const close = (id: number) => undoBar.close(id);

// Смахивание вбок — drag="x" фронта: дальше порога плашка уходит, ближе — пружиной на место
type SwipeableProps = { id: number; enabled: boolean; swiped: RefObject<boolean>; children: React.ReactNode };

const Swipeable = ({ id, enabled, swiped, children }: SwipeableProps) => {
  const x = useSharedValue(0);
  const mark = (value: boolean) => {
    swiped.current = value;
  };

  const pan = Gesture.Pan()
    .enabled(enabled)
    .activeOffsetX([-12, 12])
    .failOffsetY([-12, 12])
    // Касание — ещё не свайп; свайпом оно становится, когда палец ушёл вбок
    .onBegin(() => scheduleOnRN(mark, false))
    .onStart(() => scheduleOnRN(mark, true))
    .onUpdate((e) => {
      x.set(e.translationX * 0.6);
    })
    .onEnd((e) => {
      if (Math.abs(e.translationX) > SWIPE_AWAY) scheduleOnRN(close, id);
      else x.set(withTiming(0, SLIDE));
    });

  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <GestureDetector gesture={pan}>
      <View collapsable={false}>
        <Animated.View style={style}>{children}</Animated.View>
      </View>
    </GestureDetector>
  );
};

const Plate = ({ item, swiped }: { item: UndoItem; swiped: RefObject<boolean> }) => {
  // Плашка могла смонтироваться не в момент показа: дорожка стартует с уже прошедшей доли
  const [lane] = useState(() => {
    const rest = Math.max(0, item.startedAt + item.timeout - Date.now());
    return { from: rest / item.timeout, duration: rest };
  });
  const progress = useSharedValue(lane.from);

  useEffect(() => {
    progress.set(withTiming(0, { duration: lane.duration, easing: Easing.linear }));
  }, [lane, progress]);

  const melt = useAnimatedStyle(() => ({ transform: [{ scaleX: progress.value }] }));

  return (
    <View className="bg-sb-ink rounded-tile flex-row items-center gap-3 overflow-hidden py-2.5 pr-2.5 pl-4">
      <Text size="sm" medium className="min-w-0 flex-1 text-sb-paper">
        {item.title}
      </Text>
      <SoftButton variant="paper" size="sm" icon={Undo2} onPress={() => !swiped.current && undoBar.undo(item.id)}>
        Вернуть
      </SoftButton>
      {/* Дорожка тает до нуля за всё время плашки */}
      <Animated.View className="absolute inset-x-5 bottom-0 h-[3px]" style={[{ transformOrigin: 'left' }, melt]}>
        <View className="bg-sb-blue flex-1 rounded-full" />
      </Animated.View>
    </View>
  );
};
