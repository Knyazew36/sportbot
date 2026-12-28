import { View } from 'react-native';
import { Eye, EyeOff, Trash2 } from 'lucide-react-native';

import {
  type AdminCatalogKind,
  type AdminExercise,
  type AdminStretch,
  useDeleteCatalogItem,
  usePublishCatalogItem,
  useUnpublishCatalogItem,
} from '@sportbot/api/entities/admin';

import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { Text } from '@/shared/ui/kit/Typography';

import { leaveItem } from './ItemScreen';

type ItemStatusProps = {
  kind: AdminCatalogKind;
  id: number;
  item: AdminExercise | AdminStretch;
};

// Где запись видна и что с ней можно сделать: снять, вернуть, удалить
export const ItemStatus = ({ kind, id, item }: ItemStatusProps) => {
  const remove = useDeleteCatalogItem();
  const unpublish = useUnpublishCatalogItem();
  const publish = usePublishCatalogItem();

  return (
    <View className="px-gutter gap-2">
      <Text size="sm" className="px-2 text-sb-ink/55">
        {`${item.status === 'CATALOG' ? 'В общем справочнике' : 'Не в справочнике — видна только автору'}${
          item.author ? `, автор: ${item.author}` : ''
        }`}
      </Text>
      {item.status === 'CATALOG' ? (
        <ConfirmAction
          trigger={<SoftButton variant="tonal" icon={EyeOff} />}
          title="Снять с публикации?"
          description="Запись пропадёт из справочника. У автора она останется личной, а там, где её уже поставили, останется по ссылке."
          confirmLabel="Снять"
          onConfirm={() => unpublish.mutateAsync({ kind, id })}
        >
          Снять с публикации
        </ConfirmAction>
      ) : (
        <SoftButton variant="tonal" icon={Eye} loading={publish.isPending} onPress={() => publish.mutate({ kind, id })}>
          Вернуть в справочник
        </SoftButton>
      )}
      <ConfirmAction
        trigger={<SoftButton variant="danger" icon={Trash2} />}
        title="Удалить запись?"
        description="Если запись стоит в чьих-то программах или тренировках, удалить не выйдет — тогда сними её с публикации."
        confirmLabel="Удалить"
        onConfirm={() => remove.mutateAsync({ kind, id }).then(leaveItem)}
      >
        Удалить запись
      </ConfirmAction>
    </View>
  );
};
