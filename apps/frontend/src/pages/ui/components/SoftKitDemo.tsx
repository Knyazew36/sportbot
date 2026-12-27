import {
  BellIcon,
  BellOffIcon,
  CheckCircle2Icon,
  CoffeeIcon,
  FlameIcon,
  GiftIcon,
  LogOutIcon,
  MoreHorizontalIcon,
  MoonIcon,
  PencilIcon,
  SearchIcon,
  StarIcon,
  UserIcon,
  UsersIcon,
  XIcon,
} from 'lucide-react'

import { type ReactNode, useState } from 'react'

import { Banner } from '@/shared/ui/kit/Banner'
import { BigStat } from '@/shared/ui/kit/BigStat'
import { BoxInput } from '@/shared/ui/kit/BoxInput'
import { Chip, ChipRow } from '@/shared/ui/kit/Chip'
import { ChoiceGroup, ChoiceTile } from '@/shared/ui/kit/ChoiceTile'
import { CountDot } from '@/shared/ui/kit/CountDot'
import { DayCell, DayLegend, MonthGrid } from '@/shared/ui/kit/DayCell'
import { FactList, FactRow } from '@/shared/ui/kit/FactRow'
import { FilterChip } from '@/shared/ui/kit/FilterChip'
import { KeyButton, KeyExternalLink, KeyLink } from '@/shared/ui/kit/KeyButton'
import { NavTile } from '@/shared/ui/kit/NavTile'
import { RangeBar } from '@/shared/ui/kit/RangeBar'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { ScreenTitle } from '@/shared/ui/kit/ScreenTitle'
import { SectionHead } from '@/shared/ui/kit/SectionHead'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftEmpty } from '@/shared/ui/kit/SoftEmpty'
import { SoftFieldBox, SoftInput, SoftTextarea } from '@/shared/ui/kit/SoftField'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { SoftSwitch } from '@/shared/ui/kit/SoftSwitch'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'
import { StatTiles } from '@/shared/ui/kit/StatTiles'
import { Tag } from '@/shared/ui/kit/Tag'
import { Tile } from '@/shared/ui/kit/Tile'
import { Poster, Text } from '@/shared/ui/kit/Typography'

import {
  DEMO_BIG_STATS,
  DEMO_CHIPS,
  DEMO_MANY_TABS,
  DEMO_MONTH,
  DEMO_NAV,
  DEMO_PERIODS,
  DEMO_STATS,
  DEMO_TABS,
  DEMO_WEEKDAYS,
} from './soft-kit-demo-data'

const noop = () => {}

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className='flex min-w-0 flex-col gap-3'>
    <SectionHead
      title={title}
      className='px-2'
    />
    {children}
  </div>
)

// Витрина компонентов мягкой системы. contain: ленты не должны распирать сетку витрины своим содержимым
export const SoftKitDemo = () => {
  const [tab, setTab] = useState<(typeof DEMO_TABS)[number]['value']>('progress')
  const [period, setPeriod] = useState<(typeof DEMO_PERIODS)[number]['value']>('month')
  const [muscle, setMuscle] = useState<(typeof DEMO_MANY_TABS)[number]['value']>('chest')
  const [chips, setChips] = useState<string[]>(['gym'])
  const [filter, setFilter] = useState<string>()
  const [choice, setChoice] = useState('a')
  const [gender, setGender] = useState('m')
  const [notify, setNotify] = useState(true)
  const [sound, setSound] = useState(false)
  const [query, setQuery] = useState('')
  const [name, setName] = useState('')
  const [banner, setBanner] = useState(true)
  const [day, setDay] = useState('d12')

  return (
    <div className='flex min-w-0 flex-col gap-8 [contain:inline-size]'>
      <Group title='Кнопки'>
        <div className='flex flex-wrap items-center gap-2'>
          <SoftButton variant='success'>Success</SoftButton>
          <SoftButton variant='rest'>Отдых</SoftButton>
          <SoftButton variant='warmup'>Разминка</SoftButton>
          <SoftButton
            variant='gold'
            aria-pressed={sound}
            onClick={() => setSound(v => !v)}
          >
            <StarIcon aria-hidden />
            Спасибо
          </SoftButton>
          <SoftButton variant='ghost'>Ghost</SoftButton>
          <SoftButton size='sm'>Маленькая</SoftButton>
          <SoftButton
            variant='tonal'
            size='icon-sm'
            aria-label='Ещё'
          >
            <MoreHorizontalIcon aria-hidden />
          </SoftButton>
        </div>
        <KeyButton
          tone='rest'
          icon={CoffeeIcon}
        >
          Отдых
        </KeyButton>
        <KeyButton
          tone='warmup'
          icon={FlameIcon}
        >
          Разминка
        </KeyButton>
        <KeyButton size='xl'>Подход сделан</KeyButton>
        <KeyButton
          size='xl'
          tone='rest'
          icon={CoffeeIcon}
        >
          Пропустить отдых
        </KeyButton>
        <KeyLink
          to='/ui'
          size='xl'
          tone='ink'
        >
          Ссылка xl
        </KeyLink>

        <KeyExternalLink
          href='https://telegram.org'
          tone='blue'
        >
          Внешний адрес клавишей
        </KeyExternalLink>
        <KeyButton
          size='xxl'
          tone='blue'
        >
          Начать подход
        </KeyButton>
        <KeyButton tone='contrast'>Следующее упражнение</KeyButton>
        {/* Плоская клавиша — так выглядят экраны тренировки */}
        <KeyButton flat>Без грани</KeyButton>
        <KeyButton
          flat
          tone='rest'
          disabled
        >
          Без грани, выключена
        </KeyButton>
      </Group>

      <Group title='Числовые поля'>
        <div className='grid grid-cols-2 gap-2'>
          <BoxInput
            label='вес, кг'
            placeholder='60'
          />
          <BoxInput
            label='повторы'
            inputMode='numeric'
            placeholder='8'
          />
        </div>
      </Group>

      <Group title='Статистика'>
        <div className='-mx-gutter'>
          <SoftSection
            title='Поднято'
            aside='за месяц'
            note='Вес × повторы по всем подходам.'
          >
            <Tile className='flex flex-col gap-4'>
              <BigStat
                value='12 480'
                unit='кг'
                caption='за 9 тренировок'
              >
                Как и за прошлый месяц.
              </BigStat>
              <RangeBar
                value={14}
                max={24}
                from={10}
                to={20}
              />
              <DayLegend
                items={[
                  { mark: 'done', label: 'Тренировка' },
                  { mark: 'missed', label: 'Пропуск' },
                  { mark: 'paused', label: 'Пауза' },
                ]}
              />
            </Tile>
          </SoftSection>
        </div>
      </Group>

      <Group title='Секция без заголовка'>
        <div className='-mx-gutter'>
          <SoftSection aside='название уже в шапке экрана'>
            <Tile>
              <ChoiceGroup
                aria-label='Сумма'
                columns={2}
              >
                {['50', '100'].map(amount => (
                  <ChoiceTile
                    key={amount}
                    title={
                      <Poster
                        as='span'
                        size='lg'
                        numeric
                      >
                        {amount}
                      </Poster>
                    }
                    selected={amount === '100'}
                    onSelect={noop}
                  />
                ))}
              </ChoiceGroup>
            </Tile>
          </SoftSection>
        </div>
      </Group>

      <Group title='Шапки'>
        <div className='-mx-gutter flex flex-col gap-4'>
          <SoftTopBar
            title='Жим штанги лёжа на наклонной скамье'
            subtitle='Грудь, трицепс'
            onBack={noop}
            action={
              <SoftButton
                variant='tonal'
                size='icon'
                aria-label='Изменить'
              >
                <PencilIcon aria-hidden />
              </SoftButton>
            }
          />
          <ScreenTitle
            as='h2'
            lead='Понедельник, 27 декабря'
            title='Мои программы тренировок'
            description='Активная — одна, остальные ждут в очереди.'
            action={<SoftButton size='sm'>Новая</SoftButton>}
          />
        </div>
      </Group>

      <Group title='Вкладки'>
        <SoftTabs
          ariaLabel='Раздел статистики'
          options={DEMO_TABS}
          value={tab}
          onValueChange={setTab}
          stretch
        />
        <SoftTabs
          ariaLabel='Период'
          size='sm'
          options={DEMO_PERIODS}
          value={period}
          onValueChange={setPeriod}
        />
        <SoftTabs
          ariaLabel='Группа мышц'
          options={DEMO_MANY_TABS}
          value={muscle}
          onValueChange={setMuscle}
        />
      </Group>

      <Group title='Чипы'>
        <div className='-mx-gutter flex flex-col gap-2.5'>
          <ChipRow>
            {DEMO_CHIPS.map(chip => (
              <Chip
                key={chip.id}
                icon={chip.icon}
                count={chip.count}
                selected={chips.includes(chip.id)}
                onClick={() =>
                  setChips(list => (list.includes(chip.id) ? list.filter(id => id !== chip.id) : [...list, chip.id]))
                }
              >
                {chip.label}
              </Chip>
            ))}
          </ChipRow>
          <ChipRow>
            <FilterChip
              label='Мышцы'
              value={filter}
              onClick={() => setFilter(v => (v ? undefined : 'Передние дельты'))}
            />
            <FilterChip
              label='Инвентарь'
              onClick={noop}
            />
            <Chip disabled>Недоступен</Chip>
          </ChipRow>
        </div>
      </Group>

      <Group title='Строки'>
        <RowGroup title='Настройки'>
          <Row
            icon={BellIcon}
            title='Напоминания'
            meta='За час до тренировки'
            htmlFor='demo-notify'
            trail={
              <SoftSwitch
                id='demo-notify'
                checked={notify}
                onCheckedChange={setNotify}
              />
            }
          />
          <Row
            icon={MoonIcon}
            title='Тема'
            trail='Тёмная'
            chevron
            onClick={noop}
          />
          <Row
            icon={UserIcon}
            title='Профиль'
            to='/ui'
          />
          <Row
            icon={GiftIcon}
            title='Недоступно'
            disabled
            onClick={noop}
          />
          <Row
            icon={LogOutIcon}
            title='Выйти'
            tone='danger'
            onClick={noop}
          />
        </RowGroup>
        <RowGroup>
          <Row
            lead={
              <Poster
                as='span'
                size='md'
              >
                01
              </Poster>
            }
            title='Разведение гантелей в наклоне сидя на скамье'
            meta='4 × 8–12'
            trail={<Tag tone='accent'>Плечи</Tag>}
            onClick={noop}
          >
            <SoftButton size='sm'>Заменить</SoftButton>
          </Row>
          <Row title='Простая строка без значка' />
          <Row
            icon={BellOffIcon}
            tone='accent'
            title='Тренировки'
            meta='на паузе до 3 января'
            onClick={noop}
          />
          <Row
            icon={StarIcon}
            tone='gold'
            title='Сказать спасибо'
            onClick={noop}
          />
        </RowGroup>
      </Group>

      <Group title='Разделы'>
        <div className='grid grid-cols-2 gap-2'>
          {DEMO_NAV.map(item => (
            <NavTile
              key={item.title}
              {...item}
              to='/ui'
            />
          ))}
        </div>
        <NavTile
          layout='row'
          icon={UsersIcon}
          title='Пригласить друга'
          summary='Тренироваться вместе веселее'
          badge={120}
          onClick={noop}
        />
      </Group>

      <Group title='Плашки'>
        {banner && (
          <Banner
            icon={BellOffIcon}
            action={{ label: 'Разрешить', onClick: noop }}
            onDismiss={() => setBanner(false)}
          >
            Бот не сможет напоминать
          </Banner>
        )}
        <Banner
          tone='warn'
          action={{ label: 'Снять', onClick: noop }}
        >
          Тренировки на паузе до 3 января
        </Banner>
        <Banner
          tone='success'
          icon={CheckCircle2Icon}
          action={{ label: 'Итог', to: '/ui' }}
        >
          Тренировка засчитана
        </Banner>
        <Banner
          tone='danger'
          icon={XIcon}
          onDismiss={noop}
        >
          Не получилось сохранить изменения
        </Banner>
        {!banner && <SoftButton onClick={() => setBanner(true)}>Вернуть скрытую плашку</SoftButton>}
      </Group>

      <Group title='Показатели'>
        <StatTiles items={DEMO_STATS} />
        <StatTiles items={DEMO_BIG_STATS} />
      </Group>

      <Group title='Теги и счётчики'>
        <div className='flex flex-wrap items-center gap-2'>
          <Tag>Штанга</Tag>
          <Tag tone='accent'>Грудь</Tag>
          <Tag
            tone='success'
            icon={CheckCircle2Icon}
          >
            Идёт
          </Tag>
          <Tag
            tone='gold'
            icon={StarIcon}
          >
            Поддержал
          </Tag>
          <Tag tone='danger'>Отклонено</Tag>
          <CountDot
            count={2}
            aria-label='ждут: 2'
          />
          <CountDot
            count={140}
            aria-label='ждут: 140'
          />
        </div>
      </Group>

      <Group title='Выбор варианта'>
        <ChoiceGroup aria-label='Комплекс'>
          <ChoiceTile
            lead={
              <Poster
                as='span'
                size='xl'
                className='w-8 text-center'
              >
                А
              </Poster>
            }
            title='Грудь и трицепс'
            description='6 упражнений, около часа'
            selected={choice === 'a'}
            onSelect={() => setChoice('a')}
          />
          <ChoiceTile
            icon={FlameIcon}
            title='Спина и бицепс'
            trail={<Tag tone='accent'>Дальше</Tag>}
            selected={choice === 'b'}
            onSelect={() => setChoice('b')}
          />
          <ChoiceTile
            title='Ноги'
            description='Пока недоступно'
            disabled
            selected={false}
            onSelect={noop}
          />
        </ChoiceGroup>
        <ChoiceGroup
          aria-label='Пол'
          columns={2}
        >
          <ChoiceTile
            icon={UserIcon}
            title='Мужчина'
            selected={gender === 'm'}
            onSelect={() => setGender('m')}
          />
          <ChoiceTile
            icon={UserIcon}
            title='Женщина'
            description='Другая фигура мышц'
            selected={gender === 'f'}
            onSelect={() => setGender('f')}
          />
        </ChoiceGroup>
      </Group>

      <Group title='Поля'>
        <SoftInput
          type='search'
          aria-label='Поиск'
          placeholder='Название упражнения'
          value={query}
          onChange={event => setQuery(event.target.value)}
          lead={<SearchIcon aria-hidden />}
          trail={
            query && (
              <SoftButton
                variant='ghost'
                size='icon-sm'
                aria-label='Очистить'
                onClick={() => setQuery('')}
              >
                <XIcon aria-hidden />
              </SoftButton>
            )
          }
        />
        <SoftFieldBox
          label='Название программы'
          hint='Его увидят друзья'
          error={name.length > 12 ? 'Не длиннее 12 символов' : undefined}
        >
          <SoftInput
            value={name}
            onChange={event => setName(event.target.value)}
            placeholder='Сила'
          />
        </SoftFieldBox>
        <SoftFieldBox label='Комментарий'>
          <SoftTextarea placeholder='Как прошло' />
        </SoftFieldBox>
        <SoftInput
          aria-label='Недоступное поле'
          placeholder='Недоступно'
          disabled
        />
      </Group>

      <Group title='Сводка'>
        <Tile className='py-1'>
          <FactList>
            <FactRow
              label='Прошлый раз'
              hint='21 декабря'
              value='60 кг × 10, 10, 9, 8'
            />
            <FactRow
              label='План'
              value='8–12 повторов'
            />
            <FactRow
              label='Мог ещё'
              value='не отвечал'
            />
          </FactList>
        </Tile>
      </Group>

      <Group title='Пусто и ошибка'>
        <Tile>
          <SoftEmpty
            title='Пока ничего нет'
            description='Сюда попадут тренировки, которые ты завершишь.'
            action={<SoftButton variant='primary'>Начать первую</SoftButton>}
          />
        </Tile>
        <SoftEmpty
          tone='error'
          title='Не загрузилось'
          description='Проверь связь и попробуй ещё раз.'
          action={<SoftButton>Повторить</SoftButton>}
        />
      </Group>

      <Group title='Месяц'>
        <Tile>
          <MonthGrid weekdays={DEMO_WEEKDAYS}>
            {DEMO_MONTH.map(cell => (
              <DayCell
                key={cell.key}
                number={cell.number}
                mark={cell.mark}
                outside={cell.outside}
                isToday={cell.key === 'd15'}
                selected={day === cell.key}
                onClick={cell.mark === 'done' ? () => setDay(cell.key) : undefined}
                ariaLabel={`${cell.number} число`}
              />
            ))}
          </MonthGrid>
        </Tile>
        <Text
          size='xs'
          className='text-sb-ink/55 px-2'
        >
          Нажимаются только тренировки
        </Text>
      </Group>
    </div>
  )
}
