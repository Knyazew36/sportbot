import { useLocalSearchParams } from 'expo-router';

import type { AdminCatalogKind } from '@sportbot/api/entities/admin';

import { ExerciseEditor } from './components/ExerciseEditor';
import { StretchEditor } from './components/StretchEditor';

// Создание и правка записи справочника (frontend-tz, 14.1). itemId «new» — новая запись
const AdminCatalogItemPage = () => {
  const params = useLocalSearchParams<{ kind: string; itemId: string }>();
  const kind: AdminCatalogKind = params.kind === 'stretch' ? 'stretch' : 'exercise';
  const id = params.itemId === 'new' ? null : Number(params.itemId);

  return kind === 'exercise' ? <ExerciseEditor id={id} /> : <StretchEditor id={id} />;
};

export default AdminCatalogItemPage;
