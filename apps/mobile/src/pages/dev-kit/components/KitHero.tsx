import { View } from 'react-native';
import { Check, Ellipsis, Flame, Info, TriangleAlert } from 'lucide-react-native';

import { Banner } from '@/shared/ui/kit/Banner';
import { HeroCard, HeroChip, HeroFacts, HeroIconButton, HeroStat, HeroStats } from '@/shared/ui/kit/HeroCard';
import { IconBadge } from '@/shared/ui/kit/IconBadge';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { ScreenTitle } from '@/shared/ui/kit/ScreenTitle';
import { SegmentBar } from '@/shared/ui/kit/SegmentBar';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { Title } from '@/shared/ui/kit/Typography';

import { HERO_FACTS } from '../model/demo-data';

export const KitHero = () => (
  <>
    <ScreenTitle lead="Понедельник" title="Сегодня грудь и спина" description="Заголовок экрана обычным регистром" />
    <SoftSection title="HeroCard">
      <HeroCard tone="plan">
        <View className="flex-row items-center justify-between">
          <HeroChip>3 из 6</HeroChip>
          <HeroIconButton icon={Ellipsis} accessibilityLabel="Ещё" />
        </View>
        <Title size="2xl">День А</Title>
        <HeroFacts items={HERO_FACTS} />
        <SegmentBar total={6} done={2} />
        <KeyButton>Начать тренировку</KeyButton>
      </HeroCard>
      <HeroCard tone="work">
        <Title size="xl">Тренировка идёт</Title>
        <HeroStats>
          <HeroStat value="1:05:30" label="Время" />
          <HeroStat value="12" label="Подходов" />
          <HeroStat value="4 320" unit="кг" label="Тоннаж" />
        </HeroStats>
      </HeroCard>
      <HeroCard tone="done">
        <IconBadge icon={Check} />
        <Title size="xl">День закрыт</Title>
        <SoftButton variant="paper">Итоги</SoftButton>
      </HeroCard>
      <HeroCard tone="calm">
        <IconBadge icon={Flame} />
        <Title size="xl">Отдых</Title>
      </HeroCard>
    </SoftSection>
    <SoftSection title="Banner">
      <Banner icon={Info} action={{ label: 'Включить' }}>
        Напоминания выключены
      </Banner>
      <Banner tone="warn" icon={TriangleAlert} onDismiss={() => undefined}>
        Нет связи — записи уйдут позже
      </Banner>
      <Banner tone="success" icon={Check}>
        Записано
      </Banner>
      <Banner tone="danger" icon={TriangleAlert}>
        Не получилось сохранить
      </Banner>
    </SoftSection>
  </>
);
