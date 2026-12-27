import { View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { ArrowRight, LayoutList } from 'lucide-react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import { type Cooldown } from '@sportbot/api/entities/workout';
import { ROUTES } from '@/shared/config/routes';
import { STRETCH_FORMS } from '@/shared/lib/plural-forms';
import { HeroCard } from '@/shared/ui/kit/HeroCard';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftStickyFooter } from '@/shared/ui/kit/SoftStickyFooter';
import { Text, Title } from '@/shared/ui/kit/Typography';

import { StretchMuscles } from './StretchMuscles';

// Сразу после «Завершить»: один вопрос — растянуться сейчас или к итогу
export const OfferView = ({ cooldown }: { cooldown: Cooldown }) => {
  const workoutId = String(cooldown.workoutId);
  const summary = { pathname: ROUTES.WORKOUT_SUMMARY, params: { workoutId } };
  const count = cooldown.main.length + cooldown.optional.length;
  // Растяжек под эти мышцы нет — предлагать нечего, сразу итог
  if (!count) return <Redirect href={summary} />;

  return (
    <Screen
      fullscreen
      footer={
        <SoftStickyFooter>
          {/* Сразу к первой растяжке: обзор списка здесь был бы вторым предложением подряд */}
          <KeyButton
            tone="blue"
            icon={ArrowRight}
            onPress={() => router.replace({ pathname: ROUTES.COOLDOWN, params: { workoutId, start: '1' } })}
          >
            Начать заминку
          </KeyButton>
          <SoftButton size="lg" onPress={() => router.replace(summary)}>
            Пропустить
          </SoftButton>
        </SoftStickyFooter>
      }
      className="gap-6 pt-4 pb-8"
    >
      <HeroCard tone="calm" className="mx-gutter gap-2">
        <Text size="sm" className="text-sb-ink/55">
          Тренировка засчитана, теперь
        </Text>
        <Title size="3xl" accessibilityRole="header" className="text-sb-blue">
          Заминка
        </Title>
        <Text size="lg" medium className="tabular-nums">
          {`~${cooldown.minutes} мин, ${pluralize(count, STRETCH_FORMS)}`}
        </Text>
      </HeroCard>
      <StretchMuscles stretches={cooldown.main} />
      {/* «Начать» ведёт сразу к первой растяжке, а выбор комплекса — на обзоре */}
      <View className="px-gutter">
        <SoftButton
          variant="tonal"
          size="lg"
          icon={LayoutList}
          onPress={() => router.replace({ pathname: ROUTES.COOLDOWN, params: { workoutId } })}
        >
          Выбрать готовый комплекс
        </SoftButton>
      </View>
    </Screen>
  );
};
