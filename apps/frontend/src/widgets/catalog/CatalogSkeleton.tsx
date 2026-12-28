import { SkeletonRows } from '@/shared/ui/kit/Skeleton'
import { SkeletonLine } from '@/shared/ui/kit/SkeletonLine'

// Выдача справочника, пока читается: «Найдено» и строки списка
export const CatalogSkeleton = () => (
  <div className='flex flex-col gap-3'>
    <div className='animate-pulse px-2 py-1 motion-reduce:animate-none'>
      <SkeletonLine className='h-3.5 w-24' />
    </div>
    <SkeletonRows rows={7} />
  </div>
)
