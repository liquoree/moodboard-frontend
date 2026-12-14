import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { cardApi } from '../api/cards.api.ts';
import { editCardRoute, routes } from '../../../shared/config/routes.ts';
import { Button, ErrorState, Loading } from '../../../shared/ui';
import { FeedView } from '@/modules/feed';
import s from './ManagementPage.module.scss';

export function MyCardsPage() {
  const cards = useQuery({ queryKey: ['cards', 'mine', 'management'], queryFn: () => cardApi.mine() });
  return (
    <main className="page-shell">
      <div className={s.heading}>
        <div>
          <span className="page-eyebrow">Моё творчество</span>
          <h1 className="page-title">Мои карточки</h1>
          <p className="page-description">Все твои публикации в одном месте.</p>
        </div>
        <Link to={routes.upload}>
          <Button>Загрузить новое</Button>
        </Link>
      </div>
      <FeedView mine />
      <section className={s.collectionList}>
        <h2>Редактирование публикаций</h2>
        {cards.isPending && <Loading />}
        {cards.isError && <ErrorState error={cards.error} />}
        {cards.isSuccess &&
          cards.data.items.map((card) => (
            <div key={card.id} className={s.rowItem}>
              <Link to={routes.card(card.id)}>{card.title}</Link>
              <Link to={editCardRoute(card.id)}>
                <Button size="small" variant="outline">
                  Изменить
                </Button>
              </Link>
            </div>
          ))}
        {cards.isSuccess && cards.data.next_cursor && (
          <p className="page-description">
            Для остальных карточек откройте нужную публикацию в ленте и нажмите «Редактировать».
          </p>
        )}
      </section>
    </main>
  );
}
