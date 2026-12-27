import { View } from 'react-native';
import { ArrowRight } from 'lucide-react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import { useCooldown } from '@/shared/local/entities/workout';

import { ROUTES } from '@/shared/config/routes';
import { STRETCH_FORMS } from '@/shared/lib/plural-forms';
import { HeroCard } from '@/shared/ui/kit/HeroCard';
import { KeyLink } from '@/shared/ui/kit/KeyButton';
import { Text } from '@/shared/ui/kit/Typography';

import { Num } from './Num';

// Заминка — следующий шаг после финиша, поэтому предлагаем её главной плашкой, а не ссылкой в журнале.
// Набор с сервера тот же, что откроется в заминке; растяжек под эти мышцы нет — нечего и предлагать
export const CooldownOffer = ({ workoutId }: { workoutId: number }) => {
  const cooldown = useCooldown(workoutId);
  const c = cooldown.data;
  if (!c || c.main.length + c.optional.length === 0) return null;

  return (
    <HeroCard tone="done">
      <View className="gap-2">
        <Text size="sm" className="opacity-60">
          Следующий шаг
        </Text>
        <Num size="xl" numeric>
          {`Заминка ~${c.minutes} мин`}
        </Num>
        <Text size="sm" className="opacity-70">
          {pluralize(c.main.length, STRETCH_FORMS)} на мышцы, которые работали. Таймер запускаешь сам.
        </Text>
      </View>
      <KeyLink
        to={{ pathname: ROUTES.COOLDOWN, params: { workoutId: String(workoutId) } }}
        tone="blue"
        icon={ArrowRight}
      >
        Начать заминку
      </KeyLink>
    </HeroCard>
  );
};
