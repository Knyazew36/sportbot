import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import { findLegalDoc } from '@/shared/config/legal';
import { Screen } from '@/shared/ui/kit/Screen';
import { TopBar } from '@/shared/ui/kit/ScreenHeader';
import { ScreenState } from '@/shared/ui/kit/ScreenState';
import { Eyebrow, Poster, Text } from '@/shared/ui/kit/Typography';

// Документ целиком: открывается и с экранов входа, и из аккаунта
const LegalPage = () => {
  const doc = findLegalDoc(useLocalSearchParams<{ doc: string }>().doc);

  return (
    <Screen fullscreen header={<TopBar title="Документы" />}>
      {doc ? (
        <View className="px-gutter gap-3 pb-10">
          <Poster size="xl" className="leading-[42px]">{doc.title}</Poster>
          <Eyebrow>Редакция от {doc.date}</Eyebrow>
          {doc.blocks.map((block, i) =>
            block.heading ? (
              <Poster key={i} size="md" className="mt-4">
                {block.heading}
              </Poster>
            ) : block.list ? (
              <View key={i} className="gap-2">
                {block.list.map((item) => (
                  <View key={item} className="flex-row gap-2">
                    <Text tone="soft">—</Text>
                    <Text tone="soft" className="flex-1">
                      {item}
                    </Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text key={i} tone="soft">
                {block.text}
              </Text>
            ),
          )}
        </View>
      ) : (
        <ScreenState state="empty" title="Документ не найден" className="mx-gutter mt-10" />
      )}
    </Screen>
  );
};

export default LegalPage;
