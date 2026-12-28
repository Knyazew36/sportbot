import { SkeletonRows, SkeletonTile } from '@/shared/ui/kit/Skeleton'
import { SkeletonLine } from '@/shared/ui/kit/SkeletonLine'

// Профиль, пока читается: карточка с фото и список разделов. Поля экрана задаёт сама страница
export const MeSkeleton = () => (
  <div
    aria-busy='true'
    aria-label='Загрузка'
    className='flex flex-col gap-3'
  >
    <div className='rounded-tile bg-sb-sheet p-4'>
      <div className='flex animate-pulse items-center gap-5 motion-reduce:animate-none'>
        <SkeletonLine className='size-20 shrink-0' />
        <div className='flex flex-1 flex-col gap-2.5'>
          <SkeletonLine className='h-7 w-3/4' />
          <SkeletonLine className='h-3.5 w-1/2' />
        </div>
      </div>
    </div>
    <SkeletonTile className='h-20' />
    <SkeletonRows rows={5} />
  </div>
)
