import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FolderHeart } from 'lucide-react';
import { Alert, Button, EmptyState, Loading, Modal } from '../../../shared/ui';
import { collectionApi } from '../api/collections.api.ts';
import s from './SaveDialog.module.scss';

export function SaveDialog({ cardId, onClose }: { cardId: string; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const collections = useQuery({ queryKey: ['collections', 'mine'], queryFn: () => collectionApi.mine() });
  const save = useMutation({
    mutationFn: (id: string) => collectionApi.saveCard(id, cardId),
    onSuccess: () => { setError(''); setMessage('Карточка сохранена в коллекцию.'); },
    onError: (reason) => setError(reason instanceof Error ? reason.message : 'Ошибка сохранения.'),
  });
  const create = useMutation({
    mutationFn: async () => {
      const created = await collectionApi.create(title.trim(), false);
      await collectionApi.saveCard(created.id, cardId);
    },
    onSuccess: () => {
      setTitle(''); setError(''); setMessage('Приватная коллекция создана, карточка сохранена.');
      void queryClient.invalidateQueries({ queryKey: ['collections'] });
    },
    onError: (reason) => setError(reason instanceof Error ? reason.message : 'Не удалось создать коллекцию.'),
  });

  return (
    <Modal title="Сохранить в коллекцию" onClose={onClose}>
      {collections.isPending && <Loading />}
      {collections.isError && <Alert>Не удалось загрузить коллекции.</Alert>}
      {collections.isSuccess && (collections.data.items.length ? (
        <div className={s.list}>{collections.data.items.map((item) => (
          <button key={item.id} className={s.item} onClick={() => save.mutate(item.id)} disabled={save.isPending}>
            <div className={s.icon}><FolderHeart size={20} /></div>
            <div><strong>{item.title}</strong><span>{item.cards_count} изображений · {item.is_public ? 'Публичная' : 'Приватная'}</span></div>
          </button>
        ))}</div>
      ) : <EmptyState title="Пока нет коллекций" description="Создайте первую коллекцию ниже." />)}
      {error && <Alert>{error}</Alert>}
      {message && <p className={s.success} role="status">{message}</p>}
      <form className={s.foot} onSubmit={(event) => { event.preventDefault(); if (title.trim()) create.mutate(); }}>
        <input aria-label="Название новой коллекции" placeholder="Новая коллекция" value={title} maxLength={120} onChange={(event) => setTitle(event.target.value)} />
        <Button type="submit" size="small" disabled={!title.trim() || create.isPending}>Создать</Button>
      </form>
    </Modal>
  );
}
