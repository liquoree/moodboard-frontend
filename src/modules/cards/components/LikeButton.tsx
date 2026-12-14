import { useState } from 'react';
import { Heart } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { useAuth } from '@/modules/auth';
import { routes } from '../../../shared/config/routes.ts';
import { compactCount } from '../../../shared/lib/format.ts';
import { cardApi } from '../api/cards.api.ts';
import s from './CardTile.module.scss';

export function LikeButton({ id, count }: { id: string; count: number }) {
  const [likedInSession, setLikedInSession] = useState(false);
  const [likesCount, setLikesCount] = useState(count);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const mutation = useMutation({
    mutationFn: () => likedInSession ? cardApi.unlike(id) : cardApi.like(id),
    onSuccess: (result) => { setLikedInSession(result.liked); setLikesCount(result.likes_count); },
  });

  const onClick = () => {
    if (!isAuthenticated) { void navigate(routes.login, { state: { from: location.pathname } }); return; }
    mutation.mutate();
  };

  return (
    <button className={`${s.like} ${likedInSession ? s.liked : ''}`} onClick={onClick} disabled={mutation.isPending}
      aria-label={likedInSession ? 'Убрать лайк' : 'Поставить лайк'} title={mutation.isError ? 'Не удалось сохранить лайк' : undefined}>
      <Heart size={16} fill={likedInSession ? 'currentColor' : 'none'} />
      <span>{compactCount(likesCount)}</span>
    </button>
  );
}
