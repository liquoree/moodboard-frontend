import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { cardApi, cardManageApi } from '../api/cards.api.ts';
import { useAuth } from '@/modules/auth';
import { routes } from '../../../shared/config/routes.ts';
import { Alert, Button, ErrorState, Loading } from '../../../shared/ui';
import s from './ManagementPage.module.scss';

export function CardEditPage() {
  const { cardId = '' } = useParams<{ cardId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const card = useQuery({ queryKey: ['card', cardId], queryFn: () => cardApi.get(cardId) });
  const [title, setTitle] = useState<string | null>(null);
  const [description, setDescription] = useState<string | null>(null);
  const [tags, setTags] = useState<string | null>(null);
  const save = useMutation({
    mutationFn: () =>
      cardManageApi.update(cardId, {
        title: (title ?? card.data!.title).trim(),
        description: description ?? card.data!.description,
        tags: (tags ?? card.data!.tags.join(', '))
          .split(',')
          .map((part) => part.trim())
          .filter(Boolean),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['card', cardId] });
      void queryClient.invalidateQueries({ queryKey: ['feed'] });
      void navigate(routes.card(cardId));
    },
  });
  const remove = useMutation({
    mutationFn: () => cardManageApi.remove(cardId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['feed'] });
      void navigate(routes.myCards);
    },
  });
  if (card.isPending)
    return (
      <main className="page-shell">
        <Loading />
      </main>
    );
  if (card.isError)
    return (
      <main className="page-shell">
        <ErrorState error={card.error} />
      </main>
    );
  if (user?.id !== card.data.author_id)
    return (
      <main className="page-shell">
        <ErrorState error={new Error('Изменять карточку может только автор.')} />
      </main>
    );

  return (
    <main className="page-shell">
      <div className={s.heading}>
        <div>
          <span className="page-eyebrow">Управление публикацией</span>
          <h1 className="page-title">Редактировать карточку</h1>
          <p className="page-description">
            <Link to={routes.card(cardId)}>Вернуться к изображению</Link>
          </p>
        </div>
      </div>
      <div className={`${s.panel} ${s.editForm}`}>
        <form
          className={s.form}
          onSubmit={(event: FormEvent) => {
            event.preventDefault();
            save.mutate();
          }}
        >
          <label>
            Название{' '}
            <input
              className={s.search}
              style={{ display: 'block', width: '100%', marginTop: 8, padding: 12 }}
              required
              maxLength={120}
              value={title ?? card.data.title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </label>
          <label>
            Описание{' '}
            <textarea
              style={{
                display: 'block',
                width: '100%',
                marginTop: 8,
                padding: 12,
                border: '1px solid #e5ecf4',
                borderRadius: 10,
              }}
              rows={5}
              maxLength={2000}
              value={description ?? card.data.description ?? ''}
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>
          <label>
            Теги через запятую{' '}
            <input
              className={s.search}
              style={{ display: 'block', width: '100%', marginTop: 8, padding: 12 }}
              value={tags ?? card.data.tags.join(', ')}
              onChange={(event) => setTags(event.target.value)}
            />
          </label>
          {save.isError && <Alert>{save.error.message}</Alert>}
          {remove.isError && <Alert>{remove.error.message}</Alert>}
          <Button type="submit" disabled={save.isPending}>
            Сохранить
          </Button>
          <Button
            type="button"
            variant="danger"
            disabled={remove.isPending}
            onClick={() => {
              if (window.confirm('Удалить карточку без возможности восстановления?')) remove.mutate();
            }}
          >
            Удалить карточку
          </Button>
        </form>
      </div>
    </main>
  );
}
