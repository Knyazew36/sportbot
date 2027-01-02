import { useState } from 'react';
import { View } from 'react-native';
import { Check, Minus, X } from 'lucide-react-native';

import type { VacuumLevel, VacuumSessionProgress } from '@sportbot/api/entities/vacuum';

import { HeroCard } from '@/shared/ui/kit/HeroCard';
import { Icon } from '@/shared/ui/kit/Icon';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftStickyFooter } from '@/shared/ui/kit/SoftStickyFooter';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { Poster, Text } from '@/shared/ui/kit/Typography';
import { POSE_LABEL } from '@/widgets/vacuum/labels';

import { summaryText } from '../lib/run-texts';
import { DOUBLE_TAP_MS, type VacuumRunFlow } from '../model/use-vacuum-run-flow';

type RunSummaryProps = {
  flow: VacuumRunFlow;
  level: VacuumLevel;
  history?: VacuumSessionProgress[];
  onClose: () => void;
};

export const RunSummary = ({ flow, level, history, onClose }: RunSummaryProps) => {
  const { holds, session, save } = flow;
  // «Готово» встаёт на место «Отпустил»: двойной тап на последнем подходе закрыл бы итог, не показав его
  const [shownAt] = useState(() => Date.now());
  const total = holds.reduce((sum, seconds) => sum + seconds, 0);

  return (
    <Screen
      fullscreen
      header={
        <SoftTopBar
          onBack={onClose}
          backIcon={X}
          title={save.isError ? 'Занятие не сохранено' : 'Занятие сохранено'}
          subtitle={`Уровень ${level.level} · ${POSE_LABEL[session.pose]}`}
        />
      }
      footer={
        <SoftStickyFooter>
          <KeyButton
            tone="blue"
            icon={Check}
            onPress={() => {
              if (Date.now() - shownAt >= DOUBLE_TAP_MS) onClose();
            }}
          >
            Готово
          </KeyButton>
        </SoftStickyFooter>
      }
      className="gap-4 py-4"
    >
      <View className="px-gutter">
        <HeroCard tone="plan" className="gap-2.5">
          <Text size="sm" className="opacity-85">
            Удержано всего
          </Text>
          <Poster size="3xl" numeric>
            {`${total} сек`}
          </Poster>
          <Text size="sm">{summaryText({ ...session, holds }, history)}</Text>
        </HeroCard>
      </View>
      <View className="px-gutter gap-2">
        {save.isError && (
          <SoftButton variant="tonal" onPress={save.retry}>
            Сохранить ещё раз
          </SoftButton>
        )}
        <RowGroup>
          {holds.map((seconds, i) => (
            <Row
              // Подходы только дописываются, порядок не меняется
              key={i}
              title={`Подход ${i + 1}`}
              trail={
                <View
                  accessible
                  accessibilityLabel={`${seconds} с, ${seconds >= level.seconds ? 'по цели' : 'короче цели'}`}
                  className="flex-row items-center gap-2"
                >
                  <Text size="sm" className="text-sb-ink/55">
                    {`${seconds} с`}
                  </Text>
                  {seconds >= level.seconds ? (
                    <Icon as={Check} className="text-sb-blue size-4" />
                  ) : (
                    <Icon as={Minus} className="text-sb-ink/55 size-4" />
                  )}
                </View>
              }
            />
          ))}
        </RowGroup>
      </View>
    </Screen>
  );
};
