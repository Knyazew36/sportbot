import { SkeletonTile } from '@/shared/ui/kit/Skeleton'
import { SkeletonLine } from '@/shared/ui/kit/SkeletonLine'

import { ActiveProgramSkeleton } from './ActiveProgramSkeleton'

// Программы, пока читается список: активная программа и три пути к другой
export const ProgramsSkeleton = () => (
  <div className='flex flex-col gap-6'>
    <ActiveProgramSkeleton />
    <div className='flex flex-col gap-3'>
      <div className='animate-pulse px-5 py-1 motion-reduce:animate-none'>
        <SkeletonLine className='h-5 w-44' />
      </div>
      <div className='px-gutter flex flex-col gap-2.5'>
        <div className='flex gap-2.5'>
          <SkeletonTile className='h-32 flex-1' />
          <SkeletonTile className='h-32 flex-1' />
        </div>
        <SkeletonTile className='h-20' />
      </div>
    </div>
  </div>
)
