import { View } from 'react-native';

import { RESERVE_HELP } from '@sportbot/api/lib/reserve';
import { FactList, FactRow } from '@/shared/ui/kit/FactRow';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SheetSection } from '@/shared/ui/kit/SheetSection';
import { Text } from '@/shared/ui/kit/Typography';

type ReserveHelpSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

// Справка по «?» у вопроса о запасе: что это, зачем спрашиваем и на что влияет каждый ответ
export const ReserveHelpSheet = ({ open, onOpenChange }: ReserveHelpSheetProps) => (
  <Sheet open={open} onOpenChange={onOpenChange} title={RESERVE_HELP.title} kicker="совет на следующую тренировку">
    <View className="pb-5">
      <SheetSection>
        <Text size="sm" className="text-sb-ink">
          {RESERVE_HELP.lead}
        </Text>
      </SheetSection>
      <SheetSection title="Что будет с ответом">
        <FactList>
          {RESERVE_HELP.points.map((point) => (
            <FactRow key={point.answer} label={point.answer} value={point.effect} />
          ))}
        </FactList>
      </SheetSection>
      <SheetSection title="Зачем">
        <Text size="sm" className="text-sb-ink">
          {RESERVE_HELP.why}
        </Text>
      </SheetSection>
      <Text size="xs" tone="muted">
        {RESERVE_HELP.optional} {RESERVE_HELP.off}
      </Text>
    </View>
  </Sheet>
);
