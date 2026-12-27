import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { findLegalDoc } from '@/shared/config/legal';
import { Screen } from '@/shared/ui/kit/Screen';
import { ScreenTitle } from '@/shared/ui/kit/ScreenTitle';
import { SoftScreenState } from '@/shared/ui/kit/SoftScreenState';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { Text, Title } from '@/shared/ui/kit/Typography';

// Документ целиком: открывается и с экранов входа, и из аккаунта
const LegalPage = () => {
  const doc = findLegalDoc(useLocalSearchParams<{ doc: string }>().doc);

  return (
    <Screen fullscreen header={<SoftTopBar title="Документы" onBack={() => router.back()} />} className="gap-4 pt-3">
      {doc ? (
        <>
          <ScreenTitle title={doc.title} description={`Редакция от ${doc.date}`} />
          <View className="px-inset gap-3 pb-6">
            {doc.blocks.map((block, i) =>
              block.heading ? (
                <Title key={i} size="lg" accessibilityRole="header" className="text-sb-ink mt-4">
                  {block.heading}
                </Title>
              ) : block.list ? (
                <View key={i} className="gap-2">
                  {block.list.map((item) => (
                    <View key={item} className="flex-row gap-2">
                      <Text className="text-sb-ink/55">•</Text>
                      <Text className="text-sb-ink/80 flex-1">{item}</Text>
                    </View>
                  ))}
                </View>
              ) : (
                <Text key={i} className="text-sb-ink/80">
                  {block.text}
                </Text>
              ),
            )}
          </View>
        </>
      ) : (
        <SoftScreenState state="empty" title="Документ не найден" />
      )}
    </Screen>
  );
};

export default LegalPage;
