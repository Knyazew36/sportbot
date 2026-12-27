import { useState } from 'react';

import type { CatalogKind } from '@sportbot/api/entities/catalog';
import { ROUTES } from '@/shared/config/routes';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftStickyFooter } from '@/shared/ui/kit/SoftStickyFooter';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { ExerciseCreateSheet } from '@/widgets/catalog/ExerciseCreateSheet';
import { NewEntryButton } from '@/widgets/catalog/NewEntryButton';
import { StretchCreateSheet } from '@/widgets/catalog/StretchCreateSheet';

import { MyEntries } from './components/MyEntries';

// «Мои» справочника (frontend-tz, 11.5): свои записи и заявки — вложенным экраном, чтобы «Назад» вёл в справочник
const MyEntriesPage = () => {
  const [creating, setCreating] = useState<CatalogKind | null>(null);

  return (
    <Screen
      fullscreen
      scroll={false}
      header={<SoftTopBar title="Мои записи" backTo={ROUTES.LIBRARY} />}
      footer={
        <SoftStickyFooter>
          <NewEntryButton onCreate={setCreating} />
        </SoftStickyFooter>
      }
      className="gap-4 pt-2"
    >
      <MyEntries />
      <ExerciseCreateSheet open={creating === 'exercise'} onOpenChange={(open) => !open && setCreating(null)} />
      <StretchCreateSheet open={creating === 'stretch'} onOpenChange={(open) => !open && setCreating(null)} />
    </Screen>
  );
};

export default MyEntriesPage;
