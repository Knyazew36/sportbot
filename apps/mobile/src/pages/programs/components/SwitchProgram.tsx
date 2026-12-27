import { View } from 'react-native';
import { List, Plus } from 'lucide-react-native';

import { useCreateBlankProgram } from '@/features/create-program/useCreateBlankProgram';
import { ROUTES } from '@/shared/config/routes';
import { NavTile } from '@/shared/ui/kit/NavTile';
import { SectionHead } from '@/shared/ui/kit/SectionHead';

import { CatalogDoor } from './CatalogDoor';

type SwitchProgramProps = {
  /** Сколько программ, кроме активной; нет других — плитка «Мои программы» не нужна */
  otherCount: number;
  hasActive: boolean;
};

// Три пути к другой программе: свои, готовые, с нуля. Списков здесь нет, чтобы главным оставалась активная программа
export const SwitchProgram = ({ otherCount, hasActive }: SwitchProgramProps) => {
  const blank = useCreateBlankProgram();
  const hasMine = otherCount > 0;

  const own = (
    <NavTile
      icon={Plus}
      onPress={() => {
        if (!blank.isPending) void blank.create().catch(() => undefined);
      }}
      title="Собрать свою"
      summary="с чистого листа"
      // С тремя плитками последняя — на всю ширину, чтобы не висела в половине ряда
      layout={hasMine ? 'row' : 'tile'}
      className={hasMine ? undefined : 'grow'}
    />
  );

  return (
    <View className="gap-3">
      <SectionHead title={hasActive ? 'Сменить программу' : 'Выбрать программу'} />
      <View className="px-gutter gap-2.5">
        <View className="flex-row items-stretch gap-2.5">
          {hasMine && (
            <View className="min-w-0 flex-1">
              <NavTile
                icon={List}
                to={ROUTES.PROGRAMS_MINE}
                title="Мои программы"
                summary={hasActive ? 'включить другую' : 'включить одну из них'}
                badge={otherCount}
                className="grow"
              />
            </View>
          )}
          <View className="min-w-0 flex-1">
            <CatalogDoor />
          </View>
          {!hasMine && <View className="min-w-0 flex-1">{own}</View>}
        </View>
        {hasMine && own}
      </View>
    </View>
  );
};
