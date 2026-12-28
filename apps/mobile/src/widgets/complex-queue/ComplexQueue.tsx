import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import { complexLetter, type ProgramComplex } from '@sportbot/api/entities/program';

import { EXERCISE_FORMS } from '@/shared/lib/plural-forms';
import { SectionHead } from '@/shared/ui/kit/SectionHead';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';

import { ComplexSheet } from './ComplexSheet';
import { QUEUE_PADDING, TILE_GAP, TILE_WIDTH } from './queue-size';

type ComplexQueueProps = {
  complexes: ProgramComplex[];
  /** Какая плитка подсвечена: следующая по очереди или выбранная на сегодня */
  activeId: number | undefined;
  /** Подпись подсвеченной плитки: «следующая» */
  activeLabel?: string;
  aside?: string;
  /** Выбор комплекса из шторки; без него шторка только показывает состав */
  onPick?: (id: number) => void;
  pickLabel?: string;
  /** Своё действие в шторке комплекса вместо выбора */
  action?: (complex: ProgramComplex, close: () => void) => ReactNode;
  /** Последняя плитка ленты, например «Добавить тренировку» */
  trailing?: ReactNode;
};

// Очередь комплексов программы лентой плиток — порт widgets/complex-queue/ComplexQueue.tsx.
// Плитка открывает состав комплекса в шторке
export const ComplexQueue = ({
  complexes,
  activeId,
  activeLabel,
  aside,
  onPick,
  pickLabel,
  action,
  trailing,
}: ComplexQueueProps) => {
  const [opened, setOpened] = useState<{ complex: ProgramComplex; index: number } | null>(null);
  const listRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [width, setWidth] = useState(0);

  // Активная плитка может уехать за край ленты — прокручиваем к ней только ленту
  const activeIndex = complexes.findIndex((c) => c.id === activeId);
  useEffect(() => {
    if (activeIndex < 0 || !width) return;
    const x = QUEUE_PADDING + activeIndex * (TILE_WIDTH + TILE_GAP) - (width - TILE_WIDTH) / 2;
    listRef.current?.scrollTo({ x: Math.max(x, 0), animated: true });
  }, [activeIndex, width]);

  return (
    <View className="gap-3">
      <View className="gap-0.5">
        <SectionHead title="Очередь тренировок" />
        {aside ? (
          <Text size="xs" className="px-5 text-sb-ink/55">
            {aside}
          </Text>
        ) : null}
      </View>
      {/* Свой ScrollView вместо Rail: лента подъезжает к активной плитке, а Rail ref не отдаёт */}
      <ScrollView
        ref={listRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        contentContainerClassName="gap-2.5 px-gutter py-1"
      >
        {complexes.map((c, i) => (
          <View key={c.id} className="w-[150px] shrink-0">
            <Tile
              tone={c.id === activeId ? 'accent' : 'sheet'}
              className="min-h-[148px] grow justify-between gap-3"
              onPress={() => setOpened({ complex: c, index: i })}
            >
              <View className="flex-row items-center justify-between gap-2">
                <Title size="xl" className="text-sb-blue">
                  {complexLetter(i)}
                </Title>
                {c.id === activeId && activeLabel ? (
                  <Text size="2xs" className="font-sans-bold text-sb-blue">
                    {activeLabel}
                  </Text>
                ) : null}
              </View>
              <View className="gap-1">
                <Title size="sm" numberOfLines={3}>
                  {c.name}
                </Title>
                <Text size="2xs" className="text-sb-ink/55">
                  {pluralize(c.exercises.length, EXERCISE_FORMS)}
                </Text>
              </View>
            </Tile>
          </View>
        ))}
        {trailing ? <View className="w-[150px] shrink-0">{trailing}</View> : null}
      </ScrollView>
      <ComplexSheet
        complex={opened}
        onClose={() => setOpened(null)}
        activeId={activeId}
        onPick={onPick}
        pickLabel={pickLabel}
        action={action}
      />
    </View>
  );
};
