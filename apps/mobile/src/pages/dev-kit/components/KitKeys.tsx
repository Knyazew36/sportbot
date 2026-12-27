import { useState } from 'react';
import { View } from 'react-native';
import { Coffee, Flame, Heart, Plus, RefreshCw, Settings } from 'lucide-react-native';

import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { StreakPill } from '@/shared/ui/kit/StreakPill';
import { Tag } from '@/shared/ui/kit/Tag';

export const KitKeys = () => {
  const [liked, setLiked] = useState(false);

  return (
    <>
      <SoftSection title="KeyButton">
        <KeyButton>Начать тренировку</KeyButton>
        <KeyButton tone="blue" size="xl">
          Начать подход
        </KeyButton>
        <KeyButton tone="contrast" icon={Plus}>
          Дальше
        </KeyButton>
        <KeyButton tone="rest" size="xxl" icon={Coffee}>
          Отдых
        </KeyButton>
        <KeyButton tone="warmup" icon={Flame}>
          Разминка
        </KeyButton>
        <KeyButton tone="ink" disabled>
          Недоступно
        </KeyButton>
      </SoftSection>

      <SoftSection title="SoftButton">
        <SoftButton>Контурная</SoftButton>
        <SoftButton variant="tonal" icon={RefreshCw}>
          Повторить
        </SoftButton>
        <SoftButton variant="primary" size="lg">
          Сохранить
        </SoftButton>
        <SoftButton variant="danger">Удалить</SoftButton>
        <SoftButton variant="success">Делай</SoftButton>
        <SoftButton variant="rest">Отдых</SoftButton>
        <SoftButton variant="warmup">Разминка</SoftButton>
        <SoftButton variant="gold" icon={Heart} pressed={liked} onPress={() => setLiked((v) => !v)}>
          Спасибо
        </SoftButton>
        <SoftButton variant="ghost">Позже</SoftButton>
        <View className="flex-row items-center gap-2">
          <SoftButton variant="tonal" size="icon" icon={Settings} accessibilityLabel="Настройки" />
          <SoftButton variant="tonal" size="icon-sm" icon={Plus} accessibilityLabel="Добавить" />
          <SoftButton variant="tonal" size="sm">
            Маленькая
          </SoftButton>
          <StreakPill count={12} ariaLabel="Серия 12" />
        </View>
      </SoftSection>

      <SoftSection title="Tag">
        <View className="flex-row flex-wrap gap-2">
          <Tag>Штанга</Tag>
          <Tag tone="accent">Моя</Tag>
          <Tag tone="success">Готово</Tag>
          <Tag tone="gold">Топ</Tag>
          <Tag tone="danger">Ограничение</Tag>
        </View>
      </SoftSection>
    </>
  );
};
