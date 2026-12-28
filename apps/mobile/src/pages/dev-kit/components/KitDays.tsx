import { useState } from 'react';
import { View } from 'react-native';

import { DayCell, DayLegend, MonthGrid } from '@/shared/ui/kit/DayCell';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { TabBar } from '@/shared/ui/kit/TabBar';
import { Tile } from '@/shared/ui/kit/Tile';
import { WeekDots } from '@/shared/ui/kit/WeekDots';
import { timerFontSize } from '@/shared/ui/kit/timer-size';
import { Clock } from '@/shared/ui/kit/Typography';

import { TAB_DEMO, WEEKDAYS } from '../model/demo-data';

const MARKS = ['done', 'rest', 'missed', 'done', 'paused', 'plan', 'rest'] as const;

export const KitDays = () => {
  const [selected, setSelected] = useState(4);
  const [tab, setTab] = useState(0);
  const [width, setWidth] = useState(0);

  return (
    <>
      <SoftSection title="Меню-остров">
        <View className="-mx-gutter h-24">
          <TabBar
            items={TAB_DEMO}
            activeIndex={tab}
            onSelect={(key) => setTab(TAB_DEMO.findIndex((item) => item.key === key))}
            bottomInset={0}
          />
        </View>
      </SoftSection>

      <SoftSection title="Таймер">
        <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} className="items-center">
          {['01:30', '1:05:30', '12:34:56'].map((time) => (
            <Clock key={time} fontSize={timerFontSize(time, 110, width)}>
              {time}
            </Clock>
          ))}
        </View>
      </SoftSection>

      <SoftSection title="WeekDots">
        <Tile>
          <WeekDots
            days={WEEKDAYS.map((label, i) => ({
              key: label,
              label,
              number: 21 + i,
              mark: MARKS[i]!,
              isToday: i === 5,
              ariaLabel: label,
              onPress: () => undefined,
            }))}
          />
        </Tile>
      </SoftSection>

      <SoftSection title="MonthGrid">
        <Tile className="gap-4 px-2">
          <MonthGrid weekdays={WEEKDAYS}>
            {Array.from({ length: 31 }, (_, i) => (
              <DayCell
                key={i}
                number={i + 1}
                mark={i % 7 === 0 ? 'done' : i === 9 ? 'missed' : i === 11 ? 'paused' : i > 26 ? 'plan' : 'none'}
                isToday={i === 26}
                selected={selected === i}
                onPress={() => setSelected(i)}
                accessibilityLabel={`${i + 1} декабря`}
              />
            ))}
          </MonthGrid>
          <DayLegend
            items={[
              { mark: 'done', label: 'Сделано' },
              { mark: 'missed', label: 'Пропуск' },
              { mark: 'paused', label: 'Пауза' },
              { mark: 'plan', label: 'По плану' },
            ]}
          />
        </Tile>
      </SoftSection>
    </>
  );
};
