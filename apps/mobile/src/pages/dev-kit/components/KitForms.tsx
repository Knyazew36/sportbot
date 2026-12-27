import { useState } from 'react';
import { View } from 'react-native';
import { Dumbbell, Home } from 'lucide-react-native';

import { ChipRow, Chip } from '@/shared/ui/kit/Chip';
import { ChoiceGroup, ChoiceTile } from '@/shared/ui/kit/ChoiceTile';
import { CycleTile } from '@/shared/ui/kit/CycleTile';
import { FilterChip } from '@/shared/ui/kit/FilterChip';
import { MultiChoice } from '@/shared/ui/kit/MultiChoice';
import { SoftBoxInput } from '@/shared/ui/kit/SoftBoxInput';
import { SoftFieldBox, SoftInput, SoftTextarea } from '@/shared/ui/kit/SoftField';
import { SoftSearchField } from '@/shared/ui/kit/SoftSearchField';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { SoftSelectField } from '@/shared/ui/kit/SoftSelectField';
import { SoftSwitch } from '@/shared/ui/kit/SoftSwitch';
import { SoftTabs } from '@/shared/ui/kit/SoftTabs';
import { SoftTimerButton } from '@/shared/ui/kit/SoftTimerButton';
import { Stepper } from '@/shared/ui/kit/Stepper';

import { WEEKDAYS } from '../model/demo-data';

export const KitForms = () => {
  const [tab, setTab] = useState('week');
  const [chip, setChip] = useState(true);
  const [choice, setChoice] = useState('gym');
  const [days, setDays] = useState([0, 2, 4]);
  const [on, setOn] = useState(true);
  const [count, setCount] = useState(8);
  const [query, setQuery] = useState('');
  const [select, setSelect] = useState('a');
  const [paused, setPaused] = useState(true);

  return (
    <>
      <SoftSection title="SoftTabs">
        <SoftTabs
          value={tab}
          onValueChange={setTab}
          stretch
          options={[
            { value: 'week', label: 'Неделя' },
            { value: 'month', label: 'Месяц' },
            { value: 'year', label: 'Год', count: 3 },
          ]}
        />
      </SoftSection>

      <SoftSection title="Chip">
        <View className="-mx-gutter">
          <ChipRow>
            <Chip selected={chip} onPress={() => setChip((v) => !v)}>
              Грудь
            </Chip>
            <Chip count={12}>Спина</Chip>
            <FilterChip label="Мышцы" onPress={() => undefined} />
            <FilterChip label="Инвентарь" value="Штанга" onPress={() => undefined} />
          </ChipRow>
        </View>
      </SoftSection>

      <SoftSection title="Выбор">
        <ChoiceGroup accessibilityLabel="Место" columns={2}>
          <ChoiceTile icon={Dumbbell} title="Зал" selected={choice === 'gym'} onSelect={() => setChoice('gym')} />
          <ChoiceTile icon={Home} title="Дом" selected={choice === 'home'} onSelect={() => setChoice('home')} />
        </ChoiceGroup>
        <MultiChoice
          accessibilityLabel="Дни"
          columns={7}
          value={days}
          onChange={setDays}
          options={WEEKDAYS.map((label, value) => ({ value, label }))}
        />
        <View className="flex-row gap-2">
          <CycleTile label="Колено" caption="нет" state="off" onPress={() => undefined} accessibilityLabel="Колено" className="flex-1" />
          <CycleTile label="Плечо" caption="бережно" state="half" onPress={() => undefined} accessibilityLabel="Плечо" className="flex-1" />
          <CycleTile label="Спина" caption="нельзя" state="on" onPress={() => undefined} accessibilityLabel="Спина" className="flex-1" />
        </View>
      </SoftSection>

      <SoftSection title="Поля">
        <SoftSearchField value={query} onValueChange={setQuery} />
        <SoftFieldBox label="Название" hint="Видно только тебе">
          <SoftInput placeholder="Моя программа" />
        </SoftFieldBox>
        <SoftFieldBox label="Почта" error="Такой адрес уже занят">
          <SoftInput defaultValue="a@b.ru" />
        </SoftFieldBox>
        <SoftTextarea placeholder="Комментарий" />
        <View className="flex-row gap-2">
          <SoftBoxInput label="Вес, кг" defaultValue="62,5" className="flex-1" />
          <SoftBoxInput label="Повторы" placeholder="8" className="flex-1" />
        </View>
        <SoftSelectField
          ariaLabel="Комплекс"
          value={select}
          onValueChange={setSelect}
          options={[
            { value: 'a', label: 'День А' },
            { value: 'b', label: 'День Б' },
          ]}
        />
      </SoftSection>

      <SoftSection title="Управление">
        <View className="flex-row items-center justify-between">
          <SoftSwitch checked={on} onCheckedChange={setOn} accessibilityLabel="Переключатель" />
          <SoftTimerButton left={45} total={60} paused={paused} onToggle={() => setPaused((v) => !v)} />
        </View>
        <Stepper value={count} onChange={setCount} unit="раз" accessibilityLabel="Повторы" size="lg" />
      </SoftSection>
    </>
  );
};
