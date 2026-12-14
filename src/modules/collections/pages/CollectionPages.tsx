import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FolderHeart, Plus, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CardGrid } from '@/modules/cards';
import { useAuth } from '@/modules/auth';
import { collectionApi, collectionManageApi } from '../api/collections.api';
import type { Collection } from '../types/collection.types';
import { mediaUrl } from '@/shared/api/client';
import { routes } from '@/shared/config/routes';
import { Alert, Button, EmptyState, ErrorState, Loading, Modal } from '@/shared/ui';
import s from './ManagementPage.module.scss';

function CollectionTile({ item }: { item: Collection }) {
  return (
    <Link to={routes.collection(item.id)} className={s.collection}>
      <div className={s.cover}>
        {item.cover_url ? <img src={mediaUrl(item.cover_url)} alt="" loading="lazy" /> : <FolderHeart size={38} />}
      </div>
      <div className={s.collectionBody}>
        <h3 className={s.collectionTitle}>{item.title}</h3>
        <div className={s.collectionMeta}>
          {item.cards_count} изображений · @{item.owner_username}
        </div>
      </div>
    </Link>
  );
}

export function CollectionsPage() {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<'public' | 'mine'>('public');
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const publicQuery = useQuery({ queryKey: ['collections', 'public'], queryFn: () => collectionApi.list() });
  const mineQuery = useQuery({
    queryKey: ['collections', 'mine'],
    queryFn: () => collectionApi.mine(),
    enabled: isAuthenticated,
  });
  const create = useMutation({
    mutationFn: () => collectionApi.create(title.trim(), isPublic),
    onSuccess: () => {
      setCreateOpen(false);
      setTitle('');
      void queryClient.invalidateQueries({ queryKey: ['collections'] });
    },
  });
  const query = tab === 'mine' ? mineQuery : publicQuery;

  return (
    <main className="page-shell">
      <div className={s.heading}>
        <div className={s.headingTitle}>
          <span className="page-eyebrow">Собирай свои находки</span>
          <h1 className="page-title">Коллекции</h1>
          <p className="page-description">Подборки изображений для новых идей и проектов.</p>
        </div>
        {isAuthenticated && (
          <Button onClick={() => setCreateOpen(true)}>
            <Plus size={17} />
            Создать коллекцию
          </Button>
        )}
      </div>
      <div className={s.tabs}>
        <button className={`${s.tab} ${tab === 'public' ? s.activeTab : ''}`} onClick={() => setTab('public')}>
          Публичные
        </button>
        {isAuthenticated && (
          <button className={`${s.tab} ${tab === 'mine' ? s.activeTab : ''}`} onClick={() => setTab('mine')}>
            Мои коллекции
          </button>
        )}
      </div>
      {query.isPending && <Loading />}
      {query.isError && <ErrorState error={query.error} onRetry={() => void query.refetch()} />}
      {query.isSuccess &&
        (!query.data.items.length ? (
          <EmptyState title="Здесь пока нет коллекций" description="Создайте первую подборку изображений." />
        ) : (
          <div className={s.grid}>
            {query.data.items.map((item) => (
              <CollectionTile key={item.id} item={item} />
            ))}
          </div>
        ))}
      {createOpen && (
        <Modal title="Новая коллекция" onClose={() => setCreateOpen(false)}>
          <form
            className={s.form}
            onSubmit={(event: FormEvent) => {
              event.preventDefault();
              create.mutate();
            }}
          >
            <label>
              Название{' '}
              <input
                className={s.search}
                style={{ display: 'block', marginTop: 9, padding: 12, width: '100%' }}
                placeholder="Мои референсы"
                maxLength={120}
                required
                value={title}
                onChange={(event) => setTitle(event.target.value)}
              />
            </label>
            <label className={s.check}>
              <input type="checkbox" checked={isPublic} onChange={(event) => setIsPublic(event.target.checked)} />
              Публичная коллекция
            </label>
            {create.isError && <Alert>{create.error.message}</Alert>}
            <Button type="submit" disabled={create.isPending || !title.trim()}>
              Создать
            </Button>
          </form>
        </Modal>
      )}
    </main>
  );
}

export function CollectionPage() {
  const { collectionId = '' } = useParams<{ collectionId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const info = useQuery({ queryKey: ['collection', collectionId], queryFn: () => collectionApi.get(collectionId) });
  const cards = useQuery({
    queryKey: ['collection', collectionId, 'cards'],
    queryFn: () => collectionApi.cards(collectionId),
  });
  const [name, setName] = useState('');
  const [publicValue, setPublicValue] = useState(false);
  const [editing, setEditing] = useState(false);
  const modify = useMutation({
    mutationFn: (payload: { title?: string; is_public?: boolean }) => collectionManageApi.update(collectionId, payload),
    onSuccess: () => {
      setEditing(false);
      void queryClient.invalidateQueries({ queryKey: ['collection', collectionId] });
      void queryClient.invalidateQueries({ queryKey: ['collections'] });
    },
  });
  const remove = useMutation({
    mutationFn: () => collectionManageApi.remove(collectionId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['collections'] });
      void navigate(routes.collections);
    },
  });
  const removeCard = useMutation({
    mutationFn: (cardId: string) => collectionManageApi.removeCard(collectionId, cardId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['collection', collectionId] });
    },
  });

  if (info.isPending)
    return (
      <main className="page-shell">
        <Loading />
      </main>
    );
  if (info.isError)
    return (
      <main className="page-shell">
        <ErrorState error={info.error} />
      </main>
    );
  const collection = info.data;
  const isOwner = user?.id === collection.owner_id;
  return (
    <main className="page-shell">
      <div className={s.heading}>
        <div className={s.headingTitle}>
          <Link to={routes.collections} style={{ color: '#2477db', fontSize: 13 }}>
            ← Коллекции
          </Link>
          <h1 className="page-title">{collection.title}</h1>
          <p className="page-description">
            {collection.cards_count} изображений · Автор:{' '}
            <Link to={routes.profile(collection.owner_username)}>@{collection.owner_username}</Link> ·{' '}
            {collection.is_public ? 'Публичная' : 'Приватная'}
          </p>
        </div>
        {isOwner && (
          <div className={s.collectionActions}>
            <Button
              variant="outline"
              onClick={() => {
                setName(collection.title);
                setPublicValue(collection.is_public);
                setEditing(true);
              }}
            >
              Редактировать
            </Button>
            <Button
              variant="danger"
              disabled={remove.isPending}
              onClick={() => {
                if (window.confirm('Удалить коллекцию? Карточки останутся в библиотеке.')) remove.mutate();
              }}
            >
              <Trash2 size={16} />
              Удалить
            </Button>
          </div>
        )}
      </div>
      {cards.isPending && <Loading />}
      {cards.isError && <ErrorState error={cards.error} onRetry={() => void cards.refetch()} />}
      {cards.isSuccess &&
        (!cards.data.items.length ? (
          <EmptyState title="Коллекция пустая" description="Сохраняй сюда карточки из ленты." />
        ) : (
          <>
            <CardGrid cards={cards.data.items} />
            {isOwner && (
              <div className={s.collectionList}>
                <h2>Управление карточками коллекции</h2>
                {cards.data.items.map((card) => (
                  <div className={s.rowItem} key={card.id}>
                    <Link to={routes.card(card.id)}>{card.title}</Link>
                    <Button
                      size="small"
                      variant="outline"
                      disabled={removeCard.isPending}
                      onClick={() => removeCard.mutate(card.id)}
                    >
                      Убрать
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </>
        ))}
      {editing && (
        <Modal title="Изменить коллекцию" onClose={() => setEditing(false)}>
          <form
            className={s.form}
            onSubmit={(event) => {
              event.preventDefault();
              modify.mutate({ title: name, is_public: publicValue });
            }}
          >
            <input
              aria-label="Название коллекции"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              maxLength={120}
              style={{ padding: 12, borderRadius: 10, border: '1px solid #e5ecf4' }}
            />
            <label className={s.check}>
              <input type="checkbox" checked={publicValue} onChange={(event) => setPublicValue(event.target.checked)} />
              Публичная
            </label>
            {modify.isError && <Alert>{modify.error.message}</Alert>}
            <Button type="submit" disabled={modify.isPending || !name.trim()}>
              Сохранить
            </Button>
          </form>
        </Modal>
      )}
    </main>
  );
}
