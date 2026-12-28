import { useFasting } from '@/shared/local/entities/fasting';

import { useFastingPromo } from '../model/use-fasting-promo';
import { FastingPromo } from './FastingPromo';
import { FastingTile } from './FastingTile';

// Голодание на главной: включено — плитка «можно ли есть», не включено — баннер-приглашение, пока его не закрыли.
// Пока данные грузятся, блока нет: главная не должна прыгать из-за побочной возможности
export const FastingBlock = () => {
  const fasting = useFasting();
  const promo = useFastingPromo();

  if (!fasting.data) return null;
  if (fasting.data.settings.enabled) return <FastingTile data={fasting.data} />;
  if (promo.hidden) return null;
  return <FastingPromo onDismiss={promo.dismiss} />;
};
