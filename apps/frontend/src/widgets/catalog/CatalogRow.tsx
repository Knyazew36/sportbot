import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'
import { MediaTile } from '@/shared/ui/kit/MediaTile'
import { Row } from '@/shared/ui/kit/RowGroup'
import { Tag } from '@/shared/ui/kit/Tag'

type CatalogRowProps = {
  name: string
  imageUrl: string | null
  meta: ReactNode
  /** Личный черновик — «не проверено» (frontend-tz, 11.1) */
  draft?: boolean
  /** Карточка записи; без ссылки строка просто показывает запись */
  to?: string
  /** Вместо ссылки — действие по тапу на строку (например, показать запись в шторке) */
  onClick?: () => void
  trail?: ReactNode
  /** Выбранная строка в множественном выборе */
  selected?: boolean
  children?: ReactNode
}

// Строка справочника: миниатюра, название, мышцы. Общая для справочника, подбора в комплекс и админки
export const CatalogRow = ({
  name,
  imageUrl,
  meta,
  draft,
  to,
  onClick,
  trail,
  selected,
  children,
}: CatalogRowProps) => (
  <Row
    lead={
      <MediaTile
        src={imageUrl}
        alt=''
      />
    }
    title={<span className='line-clamp-2'>{name}</span>}
    // Перечисления в строке идут через запятую, а сервер и вызывающие склеивают их точкой
    meta={typeof meta === 'string' ? meta.replaceAll(' · ', ', ') : meta}
    to={to}
    onClick={onClick}
    // false от условия «показать кнопку» не должен съедать шеврон
    trail={trail || undefined}
    className={cn(
      // Строка внутри List (ol), а не RowGroup: без боковых полей плитки, в ширину экрана
      'before:left-19 [ol>&]:-mx-gutter [ol>&]:px-gutter [ol>&]:before:left-gutter',
      selected && 'bg-sb-tint',
    )}
  >
    {(draft || children) && (
      <>
        {draft && <Tag>не проверено</Tag>}
        {children}
      </>
    )}
  </Row>
)
