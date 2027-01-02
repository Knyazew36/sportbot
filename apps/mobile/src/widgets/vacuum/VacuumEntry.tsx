import { Wind } from 'lucide-react-native';

import { suggestedLevel, suggestedPose, vacuumLevel } from '@sportbot/api/entities/vacuum';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { useVacuumSessions } from '@/shared/local/entities/vacuum';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftSection } from '@/shared/ui/kit/SoftSection';

import { levelSummary } from './labels';

// Вход в вакуум живота внизу «Программ»: поза последнего занятия и предложенный в ней уровень видны строкой
export const VacuumEntry = ({ title }: { title?: string }) => {
  const sessions = useVacuumSessions().data ?? [];
  const pose = suggestedPose(sessions);
  const level = vacuumLevel(suggestedLevel(sessions, pose));

  return (
    <SoftSection title={title}>
      <RowGroup>
        <Row icon={Wind} title={`Уровень ${level.level}`} meta={levelSummary(level, pose)} to={routeHref(ROUTES.VACUUM)} />
      </RowGroup>
    </SoftSection>
  );
};
