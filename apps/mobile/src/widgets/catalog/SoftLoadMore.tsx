import { SoftButton } from '@/shared/ui/kit/SoftButton';

type SoftLoadMoreProps = {
  query: { hasNextPage: boolean; isFetchingNextPage: boolean; fetchNextPage: () => Promise<unknown> };
};

// Следующая страница списка: мягкий вариант kit/LoadMore
export const SoftLoadMore = ({ query }: SoftLoadMoreProps) =>
  query.hasNextPage ? (
    <SoftButton variant="tonal" loading={query.isFetchingNextPage} onPress={() => void query.fetchNextPage()}>
      Показать ещё
    </SoftButton>
  ) : null;
