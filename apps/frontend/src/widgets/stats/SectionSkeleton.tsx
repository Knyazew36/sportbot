import { SkeletonRows, SkeletonTile } from '@/shared/ui/kit/Skeleton'
import { SkeletonLine } from '@/shared/ui/kit/SkeletonLine'

type SectionSkeletonProps = {
  /** Что под заголовком: список строк, график или пара показателей */
  shape: 'rows' | 'chart' | 'tiles'
}

// Секция статистики, пока считается: заголовок, пояснение и тело той же формы, чтобы блоки ниже не прыгали
export const SectionSkeleton = ({ shape }: SectionSkeletonProps) => (
  <div
    aria-busy='true'
    aria-label='Загрузка'
    className='flex flex-col gap-2.5'
  >
    <div className='px-inset flex animate-pulse flex-col gap-2.5 motion-reduce:animate-none'>
      <SkeletonLine className='h-5 w-36' />
      <SkeletonLine className='h-3 w-4/5' />
    </div>
    <div className='px-gutter flex flex-col gap-2'>
      {shape === 'rows' && <SkeletonRows rows={4} />}
      {shape === 'chart' && <SkeletonTile className='h-64' />}
      {shape === 'tiles' && (
        <div className='flex gap-2'>
          <SkeletonTile className='flex-1' />
          <SkeletonTile className='flex-1' />
        </div>
      )}
    </div>
  </div>
)
