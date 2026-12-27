import { WEEKLY_SETS_MAX, WEEKLY_SETS_MIN } from '@sportbot/api/lib/strength';
import type { Href } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { View } from 'react-native';

import type { ReactNode } from 'react';

import { cn } from '@/shared/lib/utils';
import { Icon } from '@/shared/ui/kit/Icon';
import { PRESS } from '@/shared/ui/kit/press';
import { Pressable } from '@/shared/ui/kit/Pressable';
import { RangeBar } from '@/shared/ui/kit/RangeBar';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { Tile } from '@/shared/ui/kit/Tile';
import { pressTarget } from '@/shared/ui/kit/to';
import { Poster, Text } from '@/shared/ui/kit/Typography';

import { ZONE_LABEL, zoneOf } from './muscle-zones';

export type MuscleLoadItem = { muscleId?: number; name: string; sets: number; forgotten?: boolean };

type MuscleLoadProps = {
  items: MuscleLoadItem[];
  title?: string;
  /** Пояснение к числам справа от заголовка */
  aside?: string;
  /** Что значат цифры */
  note?: string;
  /** Вывод словами над списком: что отстаёт и что забыто */
  summary?: string;
  /** Карта тела над полосами */
  map?: ReactNode;
  /** Куда ведёт мышца: прогресс весов по ней. Без него строки не нажимаются (превью) */
  linkTo?: (item: MuscleLoadItem) => Href;
};

// Нагрузка по мышцам — порт widgets/stats/MuscleLoad.tsx: полосы в подходах, забытые группы отмечены пунктиром
export const MuscleLoad = ({
  items,
  title = 'Нагрузка по мышцам',
  aside = 'подходов за неделю',
  note = 'Подходы на мышцу: основная в упражнении — 1, вспомогательная — 0,5.',
  summary,
  map,
  linkTo,
}: MuscleLoadProps) => {
  // Шкала не короче нормы, иначе зона 10–20 не поместилась бы
  const max = Math.max(...items.map((m) => m.sets), WEEKLY_SETS_MAX);
  return (
    <SoftSection title={title} aside={aside} note={note}>
      {summary ? (
        <Tile tone="accent">
          <Text size="sm" medium>
            {summary}
          </Text>
        </Tile>
      ) : null}
      {map}
      {items.length > 0 && (
        <Tile className="gap-1">
          {/* Шкала одна на все строки: без чисел зона ориентира была бы просто полосой */}
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            className="flex-row items-center gap-2.5"
          >
            <View className="w-[92px]" />
            <View className="h-4 min-w-0 flex-1">
              <ScaleTick value={0} share={0} edge />
              <ScaleTick value={WEEKLY_SETS_MIN} share={WEEKLY_SETS_MIN / max} />
              <ScaleTick value={WEEKLY_SETS_MAX} share={WEEKLY_SETS_MAX / max} />
            </View>
            <View className="w-8" />
            {linkTo && <View className="size-4" />}
          </View>
          {items.map((m, i) => (
            <MuscleRow
              key={m.name}
              to={linkTo?.(m)}
              label={`${m.name}: ${m.sets.toString().replace('.', ',')} подходов в неделю, ${ZONE_LABEL[zoneOf(m)]}`}
            >
              <View className="w-[92px] gap-0.5">
                <Text size="sm" medium numberOfLines={2} className={m.forgotten ? 'text-sb-ink/55' : undefined}>
                  {m.name}
                </Text>
                {!m.forgotten && (
                  <Text size="2xs" className="text-sb-ink/55">
                    {ZONE_LABEL[zoneOf(m)]}
                  </Text>
                )}
              </View>
              <View className="min-w-0 flex-1">
                {m.forgotten ? (
                  <View className="border-sb-ink/20 h-6 justify-center rounded-full border border-dashed px-2.5">
                    <Text size="2xs" className="text-sb-ink/55">
                      забыто
                    </Text>
                  </View>
                ) : (
                  <RangeBar value={m.sets} max={max} from={WEEKLY_SETS_MIN} to={WEEKLY_SETS_MAX} delay={0.25 + i * 0.05} />
                )}
              </View>
              <Poster size="xs" numberOfLines={1} className="w-8 text-right">
                {m.sets.toString().replace('.', ',')}
              </Poster>
              {linkTo && <Icon as={ChevronRight} className="text-sb-ink/35 size-4" />}
            </MuscleRow>
          ))}
        </Tile>
      )}
    </SoftSection>
  );
};

// Подпись шкалы по центру своей отметки; ноль прижат к левому краю
const TICK_WIDTH = 32;

const ScaleTick = ({ value, share, edge }: { value: number; share: number; edge?: boolean }) => (
  <View
    className={cn('absolute top-0', edge ? 'items-start' : 'items-center')}
    style={{ left: `${share * 100}%`, width: TICK_WIDTH, marginLeft: edge ? 0 : -TICK_WIDTH / 2 }}
  >
    <Text size="2xs" numberOfLines={1} className="text-sb-ink/55">
      {value}
    </Text>
  </View>
);

type MuscleRowProps = { to?: Href; label: string; children: ReactNode };

// Строка мышцы: со ссылкой — вся строка нажимается и ведёт на прогресс весов
const MuscleRow = ({ to, label, children }: MuscleRowProps) => {
  const row = 'min-h-11 flex-row items-center gap-2.5';
  if (!to)
    return (
      <View accessible accessibilityRole="image" accessibilityLabel={label} className={row}>
        {children}
      </View>
    );
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={label} onPress={pressTarget({ to })} className={cn(row, PRESS)}>
      {children}
    </Pressable>
  );
};
