import { SoftButton } from './SoftButton'

type LoadMoreProps = {
  query: { hasNextPage: boolean; isFetchingNextPage: boolean; fetchNextPage: () => Promise<unknown> }
}

// Следующая страница списка: длинные выдачи грузятся порциями по мере надобности
export const LoadMore = ({ query }: LoadMoreProps) =>
  query.hasNextPage ? (
    <SoftButton
      variant='tonal'
      className='w-full'
      disabled={query.isFetchingNextPage}
      onClick={() => void query.fetchNextPage()}
    >
      Показать ещё
    </SoftButton>
  ) : null
