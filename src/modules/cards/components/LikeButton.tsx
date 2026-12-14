import { Heart } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/modules/auth';
import { routes } from '@/shared/config/routes';
import { compactCount } from '@/shared/lib/format';
import { cardApi } from '../api/cards.api';
import s from './CardTile.module.scss';

export function LikeButton({ id, count }: { id: string; count: number }) {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const queryKey = ['card-like', user?.id, id];

  const likeQuery = useQuery({
    queryKey,
    queryFn: () => cardApi.likeState(id),
    enabled: isAuthenticated && Boolean(user?.id),
    staleTime: 60_000,
  });

  const liked = likeQuery.data?.liked ?? false;
  const likesCount = likeQuery.data?.likes_count ?? count;

  const mutation = useMutation({
    mutationFn: () => (liked ? cardApi.unlike(id) : cardApi.like(id)),
    onSuccess: (result) => {
      queryClient.setQueryData(queryKey, result);

      void queryClient.invalidateQueries({ queryKey: ['feed'] });
      void queryClient.invalidateQueries({ queryKey: ['card', id] });
    },
  });

  const onClick = () => {
    if (!isAuthenticated) {
      void navigate(routes.login, {
        state: { from: location.pathname },
      });
      return;
    }

    mutation.mutate();
  };

  const isLoading = isAuthenticated && !likeQuery.data;

  return (
    <button
      type="button"
      className={`${s.like} ${liked ? s.liked : ''}`}
      onClick={onClick}
      disabled={mutation.isPending || isLoading}
      aria-label={liked ? 'Убрать лайк' : 'Поставить лайк'}
      aria-pressed={liked}
      title={mutation.isError || likeQuery.isError ? 'Не удалось получить состояние лайка' : undefined}
    >
      <Heart size={16} fill={liked ? 'currentColor' : 'none'} />
      <span>{compactCount(likesCount)}</span>
    </button>
  );
}
