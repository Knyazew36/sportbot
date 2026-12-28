import { Rail, RailItem } from '@/shared/ui/kit/Rail'
import { SkeletonTile } from '@/shared/ui/kit/Skeleton'
import { SkeletonLine } from '@/shared/ui/kit/SkeletonLine'

const WEEK = Array.from({ length: 7 }, (_, i) => i)
const EXERCISES = [0, 1, 2]

// Главная, пока читается день: те же блоки и отступы, что у тренировочного дня, — экран не прыгает.
// Карточка нейтральная: цвет означает состояние дня, а его ещё не знаем
export const TodaySkeleton = () => (
  <div
    aria-busy='true'
    aria-label='Загрузка'
    className='flex flex-col gap-6'
  >
    <div className='flex animate-pulse flex-col gap-5 motion-reduce:animate-none'>
      <div className='px-inset flex flex-col gap-2 py-1'>
        <SkeletonLine className='h-3.5 w-32' />
        <SkeletonLine className='h-7 w-52' />
      </div>
      <div className='flex flex-col gap-3'>
        <div className='px-inset flex'>
          {WEEK.map(i => (
            <div
              key={i}
              className='flex flex-1 flex-col items-center gap-2'
            >
              <SkeletonLine className='h-2.5 w-5' />
              <SkeletonLine className='size-10' />
            </div>
          ))}
        </div>
        <SkeletonLine className='mt-[3px] mb-1.5 h-3 w-28 self-center' />
      </div>
    </div>

    <div className='mx-gutter rounded-hero bg-sb-sheet p-5'>
      <div className='flex animate-pulse flex-col gap-5 motion-reduce:animate-none'>
        <div className='flex items-center justify-between'>
          <SkeletonLine className='h-7 w-36' />
          <SkeletonLine className='size-10' />
        </div>
        <div className='flex flex-col gap-2.5'>
          <SkeletonLine className='my-1 h-8 w-3/5' />
          <SkeletonLine className='h-4 w-4/5' />
        </div>
        <SkeletonLine className='rounded-tile h-16 w-full' />
      </div>
    </div>

    <div className='flex flex-col gap-3'>
      <div className='animate-pulse px-5 py-1 motion-reduce:animate-none'>
        <SkeletonLine className='h-5 w-44' />
      </div>
      <Rail>
        {EXERCISES.map(i => (
          <RailItem
            key={i}
            className='w-[150px]'
          >
            <SkeletonTile className='h-[148px]' />
          </RailItem>
        ))}
      </Rail>
    </div>
  </div>
)
