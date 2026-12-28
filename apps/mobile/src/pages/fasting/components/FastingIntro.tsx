import { View } from 'react-native';
import { BellRing, Flame, SlidersHorizontal, Timer } from 'lucide-react-native';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { KeyLink } from '@/shared/ui/kit/KeyButton';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { ScreenTitle } from '@/shared/ui/kit/ScreenTitle';

import { INTRO_POINTS } from '../model/intro-points';

const ICONS = { timer: Timer, remind: BellRing, streak: Flame } as const;

// Голодание выключено: что это даёт и одна кнопка — настроить. История, если была, показывается ниже
export const FastingIntro = () => (
  <>
    <ScreenTitle
      title="Интервальное голодание"
      description="Ешь в выбранное окно, остальное время — без еды. Приложение само считает отрезки и ведёт серию."
    />
    <View className="px-gutter gap-4">
      <RowGroup>
        {INTRO_POINTS.map((point) => (
          <Row key={point.title} icon={ICONS[point.icon]} title={point.title} meta={point.meta} />
        ))}
      </RowGroup>
      <KeyLink to={routeHref(ROUTES.FASTING_SETUP)} tone="fast" icon={SlidersHorizontal}>
        Настроить режим
      </KeyLink>
    </View>
  </>
);
