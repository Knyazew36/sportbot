import { View } from 'react-native';

import { RESERVE_HELP } from '@sportbot/api/lib/reserve';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { Eyebrow, Text } from '@/shared/ui/kit/Typography';

type ReserveHelpSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

// Справка по «?» у вопроса о запасе: что это, зачем спрашиваем и на что влияет каждый ответ
export const ReserveHelpSheet = ({ open, onOpenChange }: ReserveHelpSheetProps) => (
  <Sheet open={open} onOpenChange={onOpenChange} title={RESERVE_HELP.title} kicker="совет на следующую тренировку">
    <View className="gap-5 pb-5">
      <Text size="sm">{RESERVE_HELP.lead}</Text>
      <View className="gap-2">
        <Eyebrow>Что будет с ответом</Eyebrow>
        <View className="border-border border-t-[1.5px]">
          {RESERVE_HELP.points.map((point) => (
            <View key={point.answer} className="border-border flex-row gap-3 border-b-[1.5px] py-2.5">
              <Text size="sm" className="w-[104px] font-medium">
                {point.answer}
              </Text>
              <Text size="sm" tone="muted" className="flex-1">
                {point.effect}
              </Text>
            </View>
          ))}
        </View>
      </View>
      <View className="gap-2">
        <Eyebrow>Зачем</Eyebrow>
        <Text size="sm">{RESERVE_HELP.why}</Text>
      </View>
      <Text size="xs" tone="muted">
        {RESERVE_HELP.optional} {RESERVE_HELP.off}
      </Text>
    </View>
  </Sheet>
);
