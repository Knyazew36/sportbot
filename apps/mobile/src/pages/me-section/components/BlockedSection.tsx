import { useUnblockUser, useUserBlocks } from '@sportbot/api/entities/user-block';

import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text } from '@/shared/ui/kit/Typography';

export const BlockedSection = ({ title }: { title?: string }) => {
  const blocks = useUserBlocks();
  const unblock = useUnblockUser();

  return (
    <SoftSection title={title}>
      {blocks.data?.length ? (
        <RowGroup>
          {blocks.data.map((b) => (
            <Row
              key={b.id}
              title={b.displayName}
              trail={
                <SoftButton
                  variant="tonal"
                  size="sm"
                  loading={unblock.isPending && unblock.variables === b.id}
                  onPress={() => unblock.mutate(b.id)}
                >
                  Вернуть
                </SoftButton>
              }
            />
          ))}
        </RowGroup>
      ) : (
        <Tile>
          <Text size="sm" className="text-sb-ink/55">
            Никого. Заблокировать можно со страницы друга или чужой программы.
          </Text>
        </Tile>
      )}
    </SoftSection>
  );
};
