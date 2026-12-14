import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { tagApi } from '../api/tags.api.ts';
import { routes } from '../../../shared/config/routes.ts';
import { EmptyState, ErrorState, Loading } from '../../../shared/ui';
import { FeedView } from '@/modules/feed';
import { TagTile } from '../components/TagTile.tsx';
import s from './TagsPage.module.scss';

export function TagsPage() {
  const [search, setSearch] = useState('');
  const tags = useQuery({ queryKey: ['tags', 'all', search], queryFn: () => tagApi.list(search, 100) });

  return (
    <main className="page-shell">
      <div className={s.head}>
        <div>
          <span className="page-eyebrow">Исследуй мир идей</span>
          <h1 className="page-title">Все теги</h1>
          <p className="page-description">Находи интересные темы и переходи к изображениям в один клик.</p>
        </div>
        <input
          className={s.search}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          type="search"
          aria-label="Поиск тегов"
          placeholder="Найти тег..."
          maxLength={50}
        />
      </div>
      {tags.isPending && <Loading />}
      {tags.isError && <ErrorState error={tags.error} onRetry={() => void tags.refetch()} />}
      {tags.isSuccess &&
        (!tags.data.length ? (
          <EmptyState title="Теги не найдены" description="Попробуйте изменить запрос." />
        ) : (
          <div className={s.grid}>
            {tags.data.map((tag) => (
              <TagTile key={tag.name} tag={tag} />
            ))}
          </div>
        ))}
    </main>
  );
}

export function TagPage() {
  const { name = '' } = useParams<{ name: string }>();
  return (
    <main className="page-shell">
      <Link className={s.back} to={routes.tags}>
        ← Все теги
      </Link>
      <div style={{ margin: '18px 0 32px' }}>
        <span className="page-eyebrow">Подборка по тегу</span>
        <h1 className="page-title">#{name}</h1>
        <p className="page-description">Вдохновение на одну тему.</p>
      </div>
      <FeedView tag={name} />
    </main>
  );
}
