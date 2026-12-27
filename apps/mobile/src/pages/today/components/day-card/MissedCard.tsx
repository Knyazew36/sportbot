import { View } from 'react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import type { DayToday } from '@sportbot/api/entities/day';
import { useIsGuest } from '@/shared/api';
import { useFixDay } from '@/shared/local/entities/day';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { DAY_FORMS } from '@/shared/lib/plural-forms';
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { HeroCard } from '@/shared/ui/kit/HeroCard';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { SoftButton, SoftLink } from '@/shared/ui/kit/SoftButton';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';

import { dayCta } from '../../model/cta';

const streakLine = ({ current, best }: DayToday['streak']) => {
  if (current > 0)
    return `Заморозка сохранила серию, сейчас ${pluralize(current, DAY_FORMS)}. Следующая заморозка через 2 недели.`;
  if (best > 0) return `Серия прервалась, рекорд серии ${pluralize(best, DAY_FORMS)} остаётся.`;
  return null;
};

type MissedCardProps = {
  day: DayToday;
  /** Три пропуска подряд — после ответа «не буду» предложить паузу */
  suggestPause: boolean;
  onOpenPick: () => void;
};

// Пропуск. Исправить (business-tz, 8.3): тренировка была без записи — отметить её;
// или потренироваться сейчас — записанная тренировка сама закроет пропуск
export const MissedCard = ({ day, suggestPause, onOpenPick }: MissedCardProps) => {
  const fix = useFixDay();
  const guest = useIsGuest();
  const dayId = day.dayId;
  const cta = dayCta(day);
  const line = streakLine(day.streak);

  return (
    <>
      <HeroCard tone="calm" className="mx-gutter">
        <View className="gap-2.5">
          <Title size="2xl" accessibilityRole="header">
            Пропуск
          </Title>
          {line ? <Text className="text-sb-ink/55">{line}</Text> : null}
        </View>
        {cta?.pick && <KeyButton onPress={onOpenPick}>Потренироваться</KeyButton>}
        {dayId && (
          <ConfirmAction
            title="Тренировка всё-таки была?"
            description="Отмечу день тренировкой дня по очереди, серия пересчитается."
            confirmLabel="Отметить"
            confirmVariant="default"
            onConfirm={() => fix.mutateAsync({ dayId, status: 'DONE' })}
            trigger={<SoftButton size="lg" />}
          >
            Тренировка была
          </ConfirmAction>
        )}
      </HeroCard>

      {suggestPause && (
        <Tile tone="accent" className="mx-gutter gap-3">
          <View className="gap-1">
            <Title size="lg" accessibilityRole="header">
              Три пропуска подряд
            </Title>
            <Text size="sm" className="text-sb-ink/55">
              {`Можно поставить паузу — ${guest ? '' : 'бот помолчит, '}пропуски на паузе не считаются, рекорд серии остаётся.`}
            </Text>
          </View>
          <SoftLink to={routeHref(ROUTES.ME_SECTION, { section: 'training' })}>Поставить паузу</SoftLink>
        </Tile>
      )}
    </>
  );
};
