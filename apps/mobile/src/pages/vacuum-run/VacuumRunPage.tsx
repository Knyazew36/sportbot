import { Redirect, useLocalSearchParams } from 'expo-router';

import { VACUUM_MAX_LEVEL, VACUUM_POSES, vacuumLevel } from '@sportbot/api/entities/vacuum';

import { ROUTES } from '@/shared/config/routes';
import { useVacuumSessions } from '@/shared/local/entities/vacuum';

import { VacuumRun } from './components/VacuumRun';

// Занятие вакуумом. Уровень и поза приходят из адреса; история нужна только итогу, поэтому занятие её не ждёт и без
// SoftQueryState: неудачное фоновое обновление не должно сбросить идущий таймер
const VacuumRunPage = () => {
  const params = useLocalSearchParams<{ level?: string; pose?: string }>();
  const history = useVacuumSessions().data;
  const level = Number(params.level);
  const pose = VACUUM_POSES.find((value) => value === params.pose);

  if (!pose || !Number.isInteger(level) || level < 1 || level > VACUUM_MAX_LEVEL)
    return <Redirect href={ROUTES.VACUUM} />;

  return <VacuumRun key={`${level}-${pose}`} level={vacuumLevel(level)} pose={pose} history={history} />;
};

export default VacuumRunPage;
