import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, FolderHeart, Plus } from 'lucide-react';
import { Alert, Button, Loading, Modal } from '@/shared/ui';
import { useToast } from '@/shared/ui/toast';
import { collectionApi } from '../api/collections.api';
import { loadSaveTargets } from '../api/save-targets.api';
import type { Collection } from '../types/collection.types';
import s from './SaveDialog.module.scss';

class CreatedButNotSavedError extends Error {
  constructor() {
    super('Коллекция создана, но карточка не сохранилась. Выберите новую коллекцию в списке и повторите.');
  }
}

export function SaveDialog({ cardId, onClose }: { cardId: string; onClose: () => void }) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const titleRef = useRef<HTMLInputElement>(null);
  const targets = useQuery({
    queryKey: ['collections', 'saveTargets', cardId],
    queryFn: () => loadSaveTargets(cardId),
  });

  useEffect(() => {
    if (showCreate) titleRef.current?.focus();
  }, [showCreate]);

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['collections'] });
    void queryClient.invalidateQueries({ queryKey: ['collection'] });
  };

  const finish = (message: string) => {
    invalidate();
    onClose();
    toast.success(message);
  };

  const save = useMutation({
    mutationFn: (collection: Collection) => collectionApi.saveCard(collection.id, cardId).then(() => collection),
    onSuccess: (collection) => finish(`Сохранено в коллекцию «${collection.title}».`),
    onError: (reason) => setError(reason instanceof Error ? reason.message : 'Не удалось сохранить карточку.'),
  });

  const create = useMutation({
    mutationFn: async (name: string) => {
      const collection = await collectionApi.create(name, false);
      try {
        await collectionApi.saveCard(collection.id, cardId);
      } catch {
        throw new CreatedButNotSavedError();
      }
      return collection;
    },
    onSuccess: (collection) => finish(`Коллекция «${collection.title}» создана, карточка сохранена.`),
    onError: (reason) => {
      setError(reason instanceof Error ? reason.message : 'Не удалось создать коллекцию.');
      if (reason instanceof CreatedButNotSavedError) {
        setTitle('');
        setShowCreate(false);
        invalidate();
      }
    },
  });
  const busy = save.isPending || create.isPending;

  const submitCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!busy && title.trim()) {
      setError('');
      create.mutate(title.trim());
    }
  };

  return (
    <Modal title="Сохранить в коллекцию" onClose={onClose}>
      <p className={s.hint}>Выберите коллекцию. Уже сохранённые отмечены голубым цветом.</p>
      {targets.isPending && <Loading label="Проверяем коллекции..." />}
      {targets.isError && (
        <div className={s.queryError}>
          <Alert>Не удалось загрузить коллекции или проверить сохранённые карточки.</Alert>
          <Button type="button" variant="outline" size="small" onClick={() => void targets.refetch()}>
            Повторить
          </Button>
        </div>
      )}
      {targets.isSuccess &&
        (targets.data.length > 0 ? (
          <div className={s.list} aria-label="Мои коллекции">
            {targets.data.map(({ collection, isSaved }) => (
              <button
                key={collection.id}
                type="button"
                className={`${s.item} ${isSaved ? s.saved : ''}`}
                aria-label={
                  isSaved
                    ? `Уже сохранено в коллекцию «${collection.title}»`
                    : `Сохранить в коллекцию «${collection.title}»`
                }
                disabled={isSaved || busy}
                onClick={() => {
                  setError('');
                  save.mutate(collection);
                }}
              >
                <span className={s.icon}>
                  <FolderHeart size={20} aria-hidden="true" />
                </span>
                <span className={s.itemInfo}>
                  <strong>{collection.title}</strong>
                  <span>
                    {collection.cards_count} изображений · {collection.is_public ? 'Публичная' : 'Приватная'}
                  </span>
                </span>
                {isSaved && (
                  <span className={s.savedStatus}>
                    <CheckCircle2 size={17} aria-hidden="true" />
                    <span>Сохранено</span>
                  </span>
                )}
              </button>
            ))}
          </div>
        ) : (
          <div className={s.empty}>
            <FolderHeart size={28} aria-hidden="true" />
            <strong>Пока нет коллекций</strong>
            <span>Создайте первую — карточка сразу сохранится в неё.</span>
          </div>
        ))}
      {error && <Alert>{error}</Alert>}
      {targets.isSuccess && (
        <div className={s.foot}>
          {!showCreate ? (
            <button
              type="button"
              className={s.createToggle}
              disabled={busy}
              aria-expanded={false}
              onClick={() => {
                setError('');
                setShowCreate(true);
              }}
            >
              <Plus size={18} aria-hidden="true" /> Новая коллекция
            </button>
          ) : (
            <form className={s.createForm} onSubmit={submitCreate}>
              <label htmlFor="save-new-collection" className={s.label}>
                Название новой коллекции
              </label>
              <input
                ref={titleRef}
                id="save-new-collection"
                placeholder="Например, Мои идеи"
                value={title}
                maxLength={120}
                required
                onChange={(event) => setTitle(event.target.value)}
              />
              <p className={s.privateHint}>Коллекция будет приватной. Это можно изменить позже.</p>
              <div className={s.actions}>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={busy}
                  onClick={() => {
                    setShowCreate(false);
                    setTitle('');
                    setError('');
                  }}
                >
                  Отмена
                </Button>
                <Button type="submit" disabled={!title.trim() || busy}>
                  {create.isPending ? 'Сохраняем...' : 'Создать и сохранить'}
                </Button>
              </div>
            </form>
          )}
        </div>
      )}
    </Modal>
  );
}
