import { useVacuumSessions } from '@/shared/local/entities/vacuum';

import { useVacuumPromo } from '../model/use-vacuum-promo';
import { VacuumPromo } from './VacuumPromo';
import { VacuumTile } from './VacuumTile';

// Вакуум на главной: занимается — плитка со стартом, не пробовал — приглашение, пока его не закрыли.
// Пока занятия не загружены, блока нет: без них не отличить новичка, а главная не должна прыгать
export const VacuumBlock = () => {
  const sessions = useVacuumSessions();
  const promo = useVacuumPromo();

  if (!sessions.data) return null;
  if (sessions.data.length) return <VacuumTile sessions={sessions.data} />;
  if (promo.hidden) return null;
  return <VacuumPromo onDismiss={promo.dismiss} />;
};
