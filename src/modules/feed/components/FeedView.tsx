import { useEffect, useRef } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { CardGrid, cardApi } from '@/modules/cards';
import { Button, EmptyState, ErrorState, Loading, SkeletonGrid } from '@/shared/ui';
import type { FeedProps } from '../types/feed.types';
import s from './FeedView.module.scss';

export function FeedView({ q, tag, authorId, mine = false, likedOnly = false, sort = 'newest' }: FeedProps) {
  const sentinel = useRef<HTMLDivElement>(null);
  const query = useInfiniteQuery({
    queryKey: ['feed', { q, tag, authorId, mine, likedOnly, sort }],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) =>
      likedOnly
        ? cardApi.liked(pageParam)
        : mine
          ? cardApi.mine(pageParam)
          : tag
            ? cardApi.byTag(tag, pageParam)
            : cardApi.list({ q, author_id: authorId, cursor: pageParam, limit: 20, sort }),
    getNextPageParam: (lastPage) => lastPage.next_cursor ?? undefined,
  });

  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;

  useEffect(() => {
    const node = sentinel.current;
    if (!node || !hasNextPage || isFetchingNextPage || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) void fetchNextPage();
      },
      { rootMargin: '350px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage, query.data?.pages.length]);

  if (query.isPending) return <SkeletonGrid />;
  if (query.isError && !query.data) return <ErrorState error={query.error} onRetry={() => void query.refetch()} />;

  const cards = query.data?.pages.flatMap((page) => page.items) ?? [];
  if (!cards.length && likedOnly) {
    return (
      <EmptyState
        title="Пока нет понравившихся карточек"
        description="Отмечайте сердечком понравившиеся публикации — они появятся здесь."
      />
    );
  }
  if (!cards.length) {
    return (
      <EmptyState
        title="Пока нет изображений"
        description={
          q || tag
            ? 'По этому запросу ничего не нашлось. Попробуйте другое слово или тег.'
            : 'Опубликуйте первую карточку, и она появится здесь.'
        }
      />
    );
  }

  return (
    <section aria-label="Лента изображений">
      <CardGrid cards={cards} />
      <div ref={sentinel} className={s.sentinel} aria-hidden="true" />
      {query.isFetchingNextPage && <Loading label="Загружаем ещё" />}
      {query.isFetchNextPageError && (
        <div className={s.bottomError} role="alert">
          <span>Не удалось загрузить следующую страницу.</span>
          <Button size="small" variant="outline" onClick={() => void fetchNextPage()}>
            Повторить
          </Button>
        </div>
      )}
      {query.hasNextPage && !query.isFetchingNextPage && !query.isFetchNextPageError && (
        <div className={s.loadMore}>
          <Button variant="outline" onClick={() => void fetchNextPage()}>
            Показать ещё
          </Button>
        </div>
      )}
    </section>
  );
}
