import { RailItem } from '@/shared/ui/kit/Rail';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';

// Разминка и кардио — не упражнения: та же плитка без номера и перехода
export const ExtraTile = ({ title, note }: { title: string; note?: string }) => (
  <RailItem className="w-[150px]">
    <Tile tone="outline" className="min-h-[148px] grow justify-between gap-3">
      <Text size="sm" medium>
        {note}
      </Text>
      <Title size="sm" numberOfLines={3}>
        {title}
      </Title>
    </Tile>
  </RailItem>
);
