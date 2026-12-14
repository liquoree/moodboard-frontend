import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight } from 'lucide-react';
import { tagApi } from '@/modules/tags';
import { routes } from '../../../shared/config/routes.ts';
import { FeedView } from '../components/FeedView.tsx';
import s from './HomePage.module.scss';

export function HomePage() {
  const [params] = useSearchParams();
  const q = params.get('q')?.trim() || undefined;
  const tags = useQuery({ queryKey: ['tags', 'popular'], queryFn: () => tagApi.list('', 5) });

  return <main className="page-shell">
    <section className={s.hero}>
      <div className={s.heading}>
        <span className="page-eyebrow">Твоя библиотека вдохновения</span>
        <h1>Идеи, которые хочется <span className={s.accent}>сохранить.</span></h1>
        <p>Открывай новые референсы, собирай коллекции и делись тем, что тебя вдохновляет.</p>
      </div>
      <div className={s.decor} aria-hidden="true" />
    </section>
    <div className={s.toolbar}>
      <div className={s.tags}>
        <span className={s.tagsLabel}>Популярные теги</span>
        {tags.data?.map((tag) => <Link className={s.pill} key={tag.name} to={routes.tag(tag.name)}>
          {tag.name} <span className={s.pillCount}>{tag.cards_count}</span>
        </Link>)}
        <Link className={s.pill} to={routes.tags}>Все теги <ArrowUpRight size={13} /></Link>
      </div>
      <div className={s.sort}>Сортировка <span>Сначала новые</span></div>
    </div>
    <h2 className={s.sectionTitle}>{q ? `Результаты поиска: «${q}»` : 'Для вашего вдохновения'}</h2>
    <FeedView q={q} />
  </main>;
}
