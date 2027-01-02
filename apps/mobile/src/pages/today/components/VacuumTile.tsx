import { View } from 'react-native';
import { Wind } from 'lucide-react-native';

import { suggestedLevel, suggestedPose, type VacuumSessionProgress } from '@sportbot/api/entities/vacuum';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { cn } from '@/shared/lib/utils';
import { Icon } from '@/shared/ui/kit/Icon';
import { PRESS } from '@/shared/ui/kit/press';
import { Pressable } from '@/shared/ui/kit/Pressable';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { pressTarget } from '@/shared/ui/kit/to';
import { Text, Title } from '@/shared/ui/kit/Typography';
import { POSE_LABEL } from '@/widgets/vacuum/labels';
import { openVacuumRun } from '@/widgets/vacuum/open-run';

// Вакуум на главной у того, кто уже занимается: противопоказания он видел, поэтому «Начать» сразу открывает занятие
export const VacuumTile = ({ sessions }: { sessions: VacuumSessionProgress[] }) => {
  const pose = suggestedPose(sessions);
  const level = suggestedLevel(sessions, pose);

  return (
    <View accessibilityLabel="Вакуум живота" className="bg-sb-sheet rounded-tile mx-gutter flex-row items-center gap-2 p-3">
      <Pressable
        accessibilityRole="link"
        onPress={pressTarget({ to: routeHref(ROUTES.VACUUM) })}
        className={cn('rounded-inner min-w-0 flex-1 flex-row items-center gap-3', PRESS)}
      >
        <View className="bg-sb-ink/6 size-12 shrink-0 items-center justify-center rounded-full">
          <Icon as={Wind} className="text-sb-ink size-5" />
        </View>
        <View className="min-w-0 flex-1 gap-0.5">
          <Title size="md" className="text-sb-ink">
            Вакуум
          </Title>
          <Text size="xs" className="text-sb-ink/55">
            {`Уровень ${level}, ${POSE_LABEL[pose]}`}
          </Text>
        </View>
      </Pressable>
      <SoftButton variant="primary" size="sm" onPress={() => openVacuumRun(level, pose)}>
        Начать
      </SoftButton>
    </View>
  );
};
