import { useState } from 'react';
import { router } from 'expo-router';
import { Library, Plus } from 'lucide-react-native';
import { View } from 'react-native';

import { complexLetter } from '@sportbot/api/entities/program';
import { useAddComplex } from '@/shared/local/entities/program';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { Icon } from '@/shared/ui/kit/Icon';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';

type AddComplexTicketProps = {
  programId: number;
  /** Сколько тренировок уже есть: новая получает следующую букву */
  count: number;
};

// Последняя плитка очереди: новая тренировка — пустая в редакторе или копия из каталога программ
export const AddComplexTicket = ({ programId, count }: AddComplexTicketProps) => {
  const [open, setOpen] = useState(false);
  const add = useAddComplex();

  const addBlank = () =>
    add.mutate(
      { programId, name: `Тренировка ${complexLetter(count)}` },
      {
        onSuccess: (program) => {
          const created = program.complexes.at(-1);
          if (created) {
            setOpen(false);
            router.push(routeHref(ROUTES.PROGRAM_COMPLEX, { programId, complexId: created.id }));
          }
        },
      },
    );

  return (
    <>
      <Tile tone="outline" className="min-h-[148px] grow justify-between gap-3" onPress={() => setOpen(true)}>
        <Icon as={Plus} className="size-6 text-sb-blue" />
        <View className="gap-1">
          <Title size="sm">Новая тренировка</Title>
          <Text size="2xs" className="text-sb-ink/55">
            Добавить
          </Text>
        </View>
      </Tile>
      <Sheet
        open={open}
        onOpenChange={setOpen}
        title="Новая тренировка"
        description="Встанет в конец очереди"
        footer={
          <View className="gap-2">
            <SoftButton variant="primary" size="lg" icon={Plus} loading={add.isPending} onPress={addBlank}>
              Собрать с нуля
            </SoftButton>
            <SoftButton
              size="lg"
              icon={Library}
              // Шторка рисуется поверх стека — закрываем её до перехода
              onPress={() => {
                setOpen(false);
                router.push(ROUTES.PROGRAM_TEMPLATES);
              }}
            >
              Из каталога программ
            </SoftButton>
          </View>
        }
      >
        <Text className="px-1 text-sb-ink/70">
          Собери с нуля или возьми готовую: открой программу в каталоге, нажми на тренировку — «Скопировать к себе».
        </Text>
      </Sheet>
    </>
  );
};
