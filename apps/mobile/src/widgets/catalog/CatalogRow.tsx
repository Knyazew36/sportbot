import type { ReactNode } from 'react';

import { cn } from '@/shared/lib/utils';
import { MediaTile } from '@/shared/ui/kit/MediaTile';
import { Row } from '@/shared/ui/kit/RowGroup';
import { Tag } from '@/shared/ui/kit/Tag';
import { Text } from '@/shared/ui/kit/Typography';

type CatalogRowProps = {
  name: string;
  imageUrl: string | null;
  meta: ReactNode;
  /** Личный черновик — «не проверено» (frontend-tz, 11.1) */
  draft?: boolean;
  /** Тап по строке: открыть карточку или показать запись в шторке */
  onPress?: () => void;
  trail?: ReactNode;
  /** Выбранная строка в множественном выборе */
  selected?: boolean;
  children?: ReactNode;
};

// Строка справочника — порт widgets/catalog/CatalogRow.tsx: миниатюра, название, мышцы.
// Общая для справочника, подбора в комплекс и замены; кладётся в RowGroup. Кнопка справа нажимается отдельно от строки
export const CatalogRow = ({ name, imageUrl, meta, draft, onPress, trail, selected, children }: CatalogRowProps) => (
  <Row
    lead={<MediaTile src={imageUrl} alt="" />}
    title={
      <Text size="lg" medium numberOfLines={2} className="text-sb-ink">
        {name}
      </Text>
    }
    // Перечисления в строке идут через запятую, а сервер и вызывающие склеивают их точкой
    meta={typeof meta === 'string' ? meta.replaceAll(' · ', ', ') : meta}
    onPress={onPress}
    // false от условия «показать кнопку» не должен съедать шеврон
    trail={trail || undefined}
    className={cn(selected && 'bg-sb-tint')}
  >
    {draft || children ? (
      <>
        {draft ? <Tag>не проверено</Tag> : null}
        {children}
      </>
    ) : null}
  </Row>
);
