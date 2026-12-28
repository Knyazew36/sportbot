import { Rail, RailItem } from '@/shared/ui/kit/Rail'
import { SkeletonTile } from '@/shared/ui/kit/Skeleton'
import { SkeletonLine } from '@/shared/ui/kit/SkeletonLine'

const COMPLEXES = [0, 1, 2]

// Активная программа, пока читается: карточка и очередь той же формы. Карточка нейтральная, как на «Сегодня»
export const ActiveProgramSkeleton = () => (
  <div
    aria-busy='true'
    aria-label='Загрузка'
    className='flex flex-col gap-6'
  >
    <div className='mx-gutter rounded-hero bg-sb-sheet p-5'>
      <div className='flex animate-pulse flex-col gap-5 motion-reduce:animate-none'>
        <div className='flex flex-col gap-2.5'>
          <SkeletonLine className='h-3.5 w-32' />
          <SkeletonLine className='h-7 w-3/4' />
        </div>
        <div className='flex gap-8'>
          <SkeletonLine className='h-10 w-20' />
          <SkeletonLine className='h-10 w-20' />
        </div>
        <SkeletonLine className='h-11 w-full' />
      </div>
    </div>
    <Rail>
      {COMPLEXES.map(i => (
        <RailItem
          key={i}
          className='w-[150px]'
        >
          <SkeletonTile className='h-[148px]' />
        </RailItem>
      ))}
    </Rail>
  </div>
)
