import { useState } from 'react';
import { router } from 'expo-router';
import { ChevronDown, ChevronUp } from 'lucide-react-native';

import { useDeleteStretchExclusion, useStretchExclusions } from '@/shared/local/entities/profile';

import { toAssetUrl } from '@/shared/api';
import { routeHref, ROUTES } from '@/shared/config/routes';
import { Icon } from '@/shared/ui/kit/Icon';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text } from '@/shared/ui/kit/Typography';
import { CatalogRow } from '@/widgets/catalog/CatalogRow';

// Растяжки, убранные кнопкой «Не предлагать» в заминке или справочнике: тут их возвращают
export const ExcludedStretchesSection = ({ title }: { title?: string }) => {
  const exclusions = useStretchExclusions();
  const restore = useDeleteStretchExclusion();
  const [open, setOpen] = useState(false);
  const list = exclusions.data ?? [];

  return (
    <SoftSection>
      <RowGroup>
        <Row
          title={title ?? 'Исключённые растяжки'}
          meta={list.length ? `Не попадут в заминку: ${list.length}` : 'Не попадут в заминку'}
          trail={<Icon as={open ? ChevronUp : ChevronDown} className="size-5 text-sb-ink/35" />}
          onPress={() => setOpen((v) => !v)}
        />
        {open
          ? list.map((e) => (
              <CatalogRow
                key={e.stretchId}
                name={e.name}
                imageUrl={toAssetUrl(e.imageUrl) ?? null}
                meta={e.muscles}
                onPress={() => router.push(routeHref(ROUTES.STRETCH, { stretchId: e.stretchId }))}
                trail={
                  <SoftButton variant="tonal" size="sm" disabled={restore.isPending} onPress={() => restore.mutate(e.stretchId)}>
                    Вернуть
                  </SoftButton>
                }
              />
            ))
          : null}
      </RowGroup>
      {open && !list.length ? (
        <Tile>
          <Text size="sm" className="text-sb-ink/55">
            Исключённых нет. Если растяжка не подходит, нажми «Не предлагать» в заминке.
          </Text>
        </Tile>
      ) : null}
    </SoftSection>
  );
};
