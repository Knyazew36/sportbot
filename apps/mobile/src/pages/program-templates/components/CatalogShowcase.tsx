import { View } from 'react-native';
import { router } from 'expo-router';
import { ArrowRight, Upload } from 'lucide-react-native';

import type { CatalogData } from '@sportbot/api/entities/program';

import { ROUTES } from '@/shared/config/routes';
import { Icon } from '@/shared/ui/kit/Icon';
import { Rail } from '@/shared/ui/kit/Rail';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';
import { TemplateCard } from '@/widgets/program-templates/TemplateCard';
import { TemplateTile } from '@/widgets/program-templates/TemplateTile';

import { byPopularity } from '../model/by-popularity';
import { CHART, CHART_MIN, COMMUNITY } from '../model/constants';
import { PopularChart } from './PopularChart';
import { SectionHeading } from './SectionHeading';

type CatalogShowcaseProps = {
  data: CatalogData;
  /** «Все» у ленты сообщества: включить фильтр «от пользователей» */
  onShowCommunity: () => void;
  /** «Весь рейтинг» под плашкой популярного: включить сортировку по популярности */
  onShowPopular: () => void;
};

// Витрина без фильтров: рейтинг того, что берут чаще, лента программ пользователей (их видно сразу, а не за
// табом) и весь каталог карточками. Лента сообщества кончается приглашением опубликовать свою: так каталог растёт
export const CatalogShowcase = ({ data, onShowCommunity, onShowPopular }: CatalogShowcaseProps) => {
  const all = [...data.templates, ...data.users];
  const chart = byPopularity(all.filter((t) => t.addedCount > 0)).slice(0, CHART);

  return (
    <>
      {chart.length >= CHART_MIN && <PopularChart list={chart} onShowAll={onShowPopular} />}

      <View className="gap-3">
        <SectionHeading
          title="От сообщества"
          aside="собрали другие, бери и правь под себя"
          action={data.users.length > COMMUNITY ? { label: 'Все', onPress: onShowCommunity } : undefined}
        />
        <Rail>
          {data.users.slice(0, COMMUNITY).map((t) => (
            <TemplateTile key={t.id} template={t} />
          ))}
          <View className="w-60 shrink-0">
            <Tile tone="accent" onPress={() => router.dismissTo(ROUTES.PROGRAMS)} className="min-h-40 grow justify-between gap-3">
              <Icon as={Upload} className="size-6 text-sb-blue" />
              <Title size="md">Собрал свою? Покажи другим</Title>
              <Text size="sm" className="text-sb-ink/55">
                В редакторе программы — блок «Каталог».
              </Text>
              <View className="flex-row items-center gap-1">
                <Text size="sm" medium className="text-sb-blue">
                  к моим программам
                </Text>
                <Icon as={ArrowRight} className="size-4 text-sb-blue" />
              </View>
            </Tile>
          </View>
        </Rail>
      </View>

      <View className="gap-3">
        <SectionHeading title="Все программы" aside={`${all.length} в каталоге`} />
        <View className="px-gutter gap-2.5">
          {all.map((t) => (
            <TemplateCard key={t.id} template={t} />
          ))}
        </View>
      </View>
    </>
  );
};
