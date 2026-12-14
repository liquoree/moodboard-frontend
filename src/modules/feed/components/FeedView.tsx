import { useEffect, useRef } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { CardGrid } from '@/modules/cards';
import { cardApi } from '@/modules/cards';
import { Button, EmptyState, ErrorState, Loading } from '../../../shared/ui';

import type { FeedProps } from '../types/feed.types.ts';

export function FeedView({ q, tag, authorId, mine = false }: FeedProps) {
  const sentinel = useRef<HTMLDivElement>(null);
  const query = useInfiniteQuery({
    queryKey: ['feed', { q, tag, authorId, mine }],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => mine ? cardApi.mine(pageParam)
      : tag ? cardApi.byTag(tag, pageParam)
        : cardApi.list({ q, author_id: authorId, cursor: pageParam, limit: 20 }),
    getNextPageParam: (lastPage) => lastPage.next_cursor ?? undefined,
  });

  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;
  useEffect(() => {
    const node = sentinel.current;
    if (!node || !hasNextPage || isFetchingNextPage || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) void fetchNextPage();
    }, { rootMargin: '350px' });
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage, query.data?.pages.length]);

  if (query.isPending) return <Loading label="Загружаем карточки" />;
  if (query.isError && !query.data) return <ErrorState error={query.error} onRetry={() => void query.refetch()} />;

  const cards = query.data?.pages.flatMap((page) => page.items) ?? [];
  if (!cards.length) return <EmptyState title="Пока нет изображений" description={q || tag
    ? 'По этому запросу ничего не нашлось. Попробуйте другое слово или тег.'
    : 'Опубликуйте первую карточку, и она появится здесь.'} />;

  return <>
    <CardGrid cards={cards} />
    <div ref={sentinel} aria-hidden="true" />
    {query.isFetchingNextPage && <Loading label="Загружаем ещё" />}
    {query.isFetchNextPageError && <ErrorState error={query.error} onRetry={() => void fetchNextPage()} />}
    {query.hasNextPage && !query.isFetchingNextPage && (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 18 }}>
        <Button variant="outline" onClick={() => void fetchNextPage()}>Показать ещё</Button>
      </div>
    )}
  </>;
}
