import type { ProgramPublication, ProgramTagResponseDto } from '../../generated/model'
import { pluralize } from '@front-cmdt/utils/pluralize'

import type { CatalogSource, Program, ProgramTagGroup } from './api'

export { type ExerciseBlock, supersetLabels, supersetLetter, toBlocks } from '../../lib/superset'

export type ProgramTag = ProgramTagResponseDto

/** Выбор в рядах чипов: код группы → код тега; группы без выбора в объекте нет */
export type TagSelection = Record<string, string>

/** Параметр поиска в ссылке каталога; коды групп с ним не совпадают — сервер не даёт завести группу «q» */
export const SEARCH_PARAM = 'q'

/** Таб каталога в ссылке: страница программы берёт её из списка того же таба */
export const SOURCE_PARAM = 'source'

/** Откуда программа в общей витрине: у программ пользователей есть автор, у шаблонов — нет */
export const catalogSourceOf = (p: Pick<Program, 'author'>): CatalogSource => (p.author ? 'users' : 'templates')

/** Сортировка каталога в ссылке; без параметра — порядок редакции, потом новые от пользователей */
export const SORT_PARAM = 'sort'

/** «12 добавлений» — сколько раз программу взяли себе */
export const addedText = (count: number): string => pluralize(count, ['добавление', 'добавления', 'добавлений'])

/** Выбор чипов из ссылки: параметр на группу. Тег из старой ссылки мог пропасть — тогда группа «все» */
export const selectionFromParams = (groups: ProgramTagGroup[], params: URLSearchParams): TagSelection => {
  const selection: TagSelection = {}
  for (const g of groups) {
    const code = params.get(g.code)
    if (code && g.tags.some(t => t.code === code)) selection[g.code] = code
  }
  return selection
}

/** Id выбранных тегов для запроса каталога, в порядке групп — ключ кэша не зависит от порядка кликов */
export const selectedTagIds = (groups: ProgramTagGroup[], selection: TagSelection): number[] =>
  groups.flatMap(g => g.tags.filter(t => selection[g.code] === t.code).map(t => t.id))

// Без Ё, Й, Ъ, Ы, Ь: их легко спутать с соседними буквами или они не начинают слов
const COMPLEX_LETTERS = 'АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ'

/** Буква комплекса по месту в очереди: А, Б, В… */
export const complexLetter = (index: number): string => COMPLEX_LETTERS.charAt(index % COMPLEX_LETTERS.length)

type VariantLink = { id: number; variantOfId: number | null }

/** Очередь программы: основные комплексы по порядку. Варианты в очереди не стоят — их выбирают вручную на день */
export const queueOf = <T extends VariantLink>(complexes: T[]): T[] => complexes.filter(c => c.variantOfId === null)

/** Варианты основного комплекса по порядку */
export const variantsOf = <T extends VariantLink>(complexes: T[], baseId: number): T[] =>
  complexes.filter(c => c.variantOfId === baseId)

/** Основной комплекс и его варианты одним рядом — из него выбирают, что делать сегодня */
export const variantGroupOf = <T extends VariantLink>(complexes: T[], id: number): T[] => {
  const baseId = complexes.find(c => c.id === id)?.variantOfId ?? id
  return complexes.filter(c => c.id === baseId || c.variantOfId === baseId)
}

/** Место комплекса в очереди; у варианта — место его основного. -1 — комплекса в программе нет */
export const queueIndexOf = (complexes: VariantLink[], id: number): number => {
  const baseId = complexes.find(c => c.id === id)?.variantOfId ?? id
  return queueOf(complexes).findIndex(c => c.id === baseId)
}

/** Подпись в переключателе вариантов: «Основная», у варианта — название без повтора названия основной */
export const variantLabel = (complex: { name: string; variantOfId: number | null }, baseName: string): string => {
  if (complex.variantOfId === null) return 'Основная'
  const prefix = `${baseName} · `
  return complex.name.startsWith(prefix) ? complex.name.slice(prefix.length) : complex.name
}

/** Порядок всех комплексов по новой очереди основных: варианты встают сразу за своим основным */
export const withVariantsOrder = (complexes: VariantLink[], queueIds: number[]): number[] =>
  queueIds.flatMap(id => [id, ...variantsOf(complexes, id).map(c => c.id)])

/** Куда добавить выбранные упражнения: к суперсету упражнения или новым суперсетом */
export type SupersetTarget = { joinItemId?: number; newSuperset?: boolean }

const JOIN_PARAM = 'join'
const NEW_SUPERSET_PARAM = 'superset'

/** Ссылка на подбор упражнений с целью-суперсетом; без цели — обычное добавление в конец */
export const withSupersetTarget = (path: string, target?: SupersetTarget): string => {
  if (target?.joinItemId) return `${path}?${JOIN_PARAM}=${target.joinItemId}`
  if (target?.newSuperset) return `${path}?${NEW_SUPERSET_PARAM}=new`
  return path
}

export const supersetTargetFromParams = (params: URLSearchParams): SupersetTarget => {
  const join = Number(params.get(JOIN_PARAM))
  if (join) return { joinItemId: join }
  return params.get(NEW_SUPERSET_PARAM) === 'new' ? { newSuperset: true } : {}
}

type PickerComplex = { name: string; exercises: { id: number; exerciseId: number; name: string }[] }

/** Подпись подбора упражнений: куда встанут выбранные — в комплекс, в суперсет к упражнению или новым суперсетом */
export const pickerSubtitle = (complex: PickerComplex | undefined, target?: SupersetTarget): string | undefined => {
  if (!complex) return undefined
  if (target?.newSuperset) return `новый суперсет в «${complex.name}»`
  const joined = complex.exercises.find(e => e.id === target?.joinItemId)
  return joined ? `в суперсет с «${joined.name}»` : `в «${complex.name}»`
}

export { planText } from '../../lib/measure'

/** Опубликовать можно только свою программу: копию шаблона или чужой каталог превратил бы в клоны */
export const isPublishable = (p: Pick<Program, 'fromFriend' | 'fromTemplate'>): boolean =>
  !p.fromFriend && !p.fromTemplate

/** Подпись кнопки публикации по статусу */
export const publishLabel = (publication: ProgramPublication): string =>
  publication === 'DRAFT' ? 'Опубликовать' : publication === 'REJECTED' ? 'Исправить и отправить' : 'Описание и теги'

/** Название тега для сравнения: регистр, ё и знаки не важны — как normalizeName на бэке */
export const normalizeTagName = (name: string): string =>
  name
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^a-zа-я0-9]+/g, ' ')
    .trim()
