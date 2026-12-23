import { useUnblockUser, useUserBlocks } from '@sportbot/api/entities/user-block';

import { Button } from '@/shared/ui/kit/Button';
import { List, ListRow } from '@/shared/ui/kit/ListRow';
import { ScreenSection } from '@/shared/ui/kit/ScreenSection';
import { Text } from '@/shared/ui/kit/Typography';

export const BlockedSection = () => {
  const blocks = useUserBlocks();
  const unblock = useUnblockUser();

  return (
    <ScreenSection>
      {blocks.data?.length ? (
        <List>
          {blocks.data.map((b, i) => (
            <ListRow
              key={b.id}
              last={i === blocks.data.length - 1}
              title={b.displayName}
              trail={
                <Button variant="outline" size="sm" loading={unblock.isPending && unblock.variables === b.id} onPress={() => unblock.mutate(b.id)}>
                  Вернуть
                </Button>
              }
            />
          ))}
        </List>
      ) : (
        <Text tone="muted">Никого. Заблокировать можно со страницы друга или чужой программы.</Text>
      )}
    </ScreenSection>
  );
};
