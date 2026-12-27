import { ActivityIndicator, View } from 'react-native';
import { RefreshCw } from 'lucide-react-native';

import { logout } from '@sportbot/api/entities/session';

import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Screen } from '@/shared/ui/kit/Screen';
import { ScreenTitle } from '@/shared/ui/kit/ScreenTitle';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { Text } from '@/shared/ui/kit/Typography';

import { PROBLEM_TEXT } from './constants';
import { useTransferGate } from './model/use-transfer-gate';

// Вместо приложения, пока решается судьба записей телефона: под ним нет ни экранов, ни синка базы
export const TransferGate = ({ userId }: { userId: number }) => {
  const { problem, retry, cancel } = useTransferGate(userId);

  if (!problem)
    return (
      <Screen fullscreen scroll={false} className="items-center justify-center gap-4">
        <ActivityIndicator size="small" colorClassName="accent-sb-ink" />
        <Text size="sm" className="px-gutter text-sb-ink/55 text-center">
          Проверяю записи с телефона
        </Text>
      </Screen>
    );

  return (
    <Screen fullscreen scroll={false} className="justify-center gap-6">
      <ScreenTitle title="Перенос не закончен" description={PROBLEM_TEXT[problem]} />
      <View className="px-gutter gap-2">
        <KeyButton icon={RefreshCw} onPress={retry}>
          Повторить
        </KeyButton>
        {/* Пока неизвестно, легла ли копия, отменить нечем — можно только выйти: отметка останется */}
        <SoftButton variant="ghost" onPress={problem === 'reset' ? cancel : logout}>
          {problem === 'reset' ? 'Отменить' : 'Выйти'}
        </SoftButton>
      </View>
    </Screen>
  );
};
