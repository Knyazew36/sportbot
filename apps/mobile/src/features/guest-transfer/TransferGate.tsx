import { ActivityIndicator, View } from 'react-native';

import { logout } from '@sportbot/api/entities/session';

import { Button } from '@/shared/ui/kit/Button';
import { Screen } from '@/shared/ui/kit/Screen';
import { Poster, Text } from '@/shared/ui/kit/Typography';

import { PROBLEM_TEXT } from './constants';
import { useTransferGate } from './model/use-transfer-gate';

// Вместо приложения, пока решается судьба записей телефона: под ним нет ни экранов, ни синка базы
export const TransferGate = ({ userId }: { userId: number }) => {
  const { problem, retry, cancel } = useTransferGate(userId);

  if (!problem)
    return (
      <Screen fullscreen scroll={false} className="items-center justify-center gap-4">
        <ActivityIndicator size="small" colorClassName="accent-smoke" />
        <Text size="sm" tone="muted" className="px-gutter text-center">
          Проверяю записи с телефона
        </Text>
      </Screen>
    );

  return (
    <Screen fullscreen scroll={false} className="justify-center gap-6">
      <View className="px-gutter gap-3">
        <Poster size="2xl">Перенос не закончен</Poster>
        <Text tone="soft">{PROBLEM_TEXT[problem]}</Text>
      </View>
      <View className="px-gutter gap-3">
        <Button size="lg" block onPress={retry}>
          Повторить
        </Button>
        {/* Пока неизвестно, легла ли копия, отменить нечем — можно только выйти: отметка останется */}
        <Button variant="ghost" block onPress={problem === 'reset' ? cancel : logout}>
          {problem === 'reset' ? 'Отменить' : 'Выйти'}
        </Button>
      </View>
    </Screen>
  );
};
