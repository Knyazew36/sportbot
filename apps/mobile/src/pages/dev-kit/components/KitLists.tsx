import { Bell, ChartNoAxesColumn, LogOut, Pause, Users } from 'lucide-react-native';
import { View } from 'react-native';

import { BigStat } from '@/shared/ui/kit/BigStat';
import { CaptionLink } from '@/shared/ui/kit/CaptionLink';
import { ExerciseClusters } from '@/shared/ui/kit/ExerciseClusters';
import { FactList, FactRow } from '@/shared/ui/kit/FactRow';
import { LetterMark } from '@/shared/ui/kit/LetterMark';
import { MediaTile } from '@/shared/ui/kit/MediaTile';
import { NavTile } from '@/shared/ui/kit/NavTile';
import { QuestionTile } from '@/shared/ui/kit/QuestionTile';
import { Rail, RailItem } from '@/shared/ui/kit/Rail';
import { RangeBar } from '@/shared/ui/kit/RangeBar';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftEmpty } from '@/shared/ui/kit/SoftEmpty';
import { SoftMistakeList, SoftStepList } from '@/shared/ui/kit/SoftStepList';
import { SkeletonRows, SkeletonTile } from '@/shared/ui/kit/Skeleton';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { StatTiles } from '@/shared/ui/kit/StatTiles';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text } from '@/shared/ui/kit/Typography';
import { ROUTES } from '@/shared/config/routes';

import { EXERCISES } from '../model/demo-data';

export const KitLists = () => (
  <>
    <SoftSection title="RowGroup" aside="Row">
      <RowGroup>
        <Row icon={Bell} title="Напоминания" meta="Каждый день в 9:00" onPress={() => undefined} />
        <Row icon={Pause} tone="accent" title="Пауза тренировок" meta="До 3 января" trail="7 дней" />
        <Row lead={<LetterMark>А</LetterMark>} title="Комплекс дня с очень длинным названием" onPress={() => undefined} />
        <Row icon={LogOut} tone="danger" title="Выйти" onPress={() => undefined} chevron={false} />
      </RowGroup>
      <RowGroup title="Суперсет">
        <ExerciseClusters items={EXERCISES}>
          {(item, _, label) => <Row title={item.name} meta={item.meta} trail={label ?? undefined} />}
        </ExerciseClusters>
      </RowGroup>
    </SoftSection>

    <SoftSection title="Плитки">
      <View className="flex-row gap-2">
        <View className="flex-1">
          <NavTile icon={Users} title="Друзья" summary="3 человека" badge={2} />
        </View>
        <View className="flex-1">
          <NavTile icon={Pause} title="Пауза" summary="До 3 января" marked />
        </View>
      </View>
      <NavTile icon={ChartNoAxesColumn} layout="row" title="Статистика" summary="Серия и тоннаж" />
      <StatTiles
        items={[
          { value: 12, label: 'Серия' },
          { value: '87%', label: 'Посещаемость' },
          { value: '12 450', unit: 'кг', label: 'Тоннаж' },
        ]}
      />
      <Tile>
        <BigStat value="102,5" unit="кг" caption="Расчётный максимум">
          На 5 кг больше, чем месяц назад
        </BigStat>
        <RangeBar className="mt-3" value={14} max={24} from={10} to={20} />
      </Tile>
      <QuestionTile title="Тренировка была?" description="Вчерашний день ещё открыт">
        <SoftButton variant="primary">Да</SoftButton>
        <SoftButton variant="tonal">Нет</SoftButton>
      </QuestionTile>
      <CaptionLink to={ROUTES.STATS}>Вся статистика</CaptionLink>
    </SoftSection>

    <SoftSection title="Rail">
      <View className="-mx-gutter">
        <Rail>
          {['Сила', 'Выносливость', 'Дом', 'Турник'].map((name) => (
            <RailItem key={name} className="w-40">
              <Tile className="grow gap-2">
                <MediaTile src={null} alt={name} size="cover" emptyLabel="нет картинки" />
                <Text medium>{name}</Text>
              </Tile>
            </RailItem>
          ))}
        </Rail>
      </View>
    </SoftSection>

    <SoftSection title="Шаги и факты">
      <Tile className="gap-4">
        <SoftStepList items={['Ляг на скамью', 'Опусти гриф к груди']} />
        <SoftMistakeList items={['локти в стороны']} />
        <FactList>
          <FactRow label="Начало" value="18:40" />
          <FactRow label="Отдых" value="12 мин" hint="между подходами" />
        </FactList>
      </Tile>
    </SoftSection>

    <SoftSection title="Загрузка и пустота">
      <SkeletonTile />
      <SkeletonRows rows={2} />
      <SoftEmpty title="Пока пусто" description="Здесь появятся записи." action={<SoftButton variant="tonal">Добавить</SoftButton>} />
      <SoftEmpty tone="error" title="Нет связи" description="Проверь интернет и попробуй ещё раз." />
    </SoftSection>
  </>
);
