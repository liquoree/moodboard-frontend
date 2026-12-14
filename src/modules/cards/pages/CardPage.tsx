import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, BookmarkPlus, Download, ImageIcon, Share2 } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { cardApi } from '../api/cards.api.ts';
import { LikeButton } from '../components/LikeButton.tsx';
import { useAuth } from '@/modules/auth';
import { SaveDialog } from '@/modules/collections';
import { mediaUrl } from '../../../shared/api/client.ts';
import { editCardRoute, routes } from '../../../shared/config/routes.ts';
import { formatDate } from '../../../shared/lib/format.ts';
import { Alert, Button, ErrorState, Loading } from '../../../shared/ui';
import { FeedView } from '@/modules/feed';
import s from './CardPage.module.scss';

export function CardPage() {
  const { cardId = '' } = useParams<{ cardId: string }>();
  const query = useQuery({ queryKey: ['card', cardId], queryFn: () => cardApi.get(cardId), enabled: !!cardId });
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [saveOpen, setSaveOpen] = useState(false);
  const [notice, setNotice] = useState('');

  const openSave = () => {
    if (!isAuthenticated) {
      void navigate(routes.login, { state: { from: location.pathname } });
      return;
    }
    setSaveOpen(true);
  };
  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setNotice('Ссылка скопирована.');
    } catch {
      setNotice('Не удалось скопировать ссылку.');
    }
  };
  const download = async (url: string, title: string) => {
    try {
      const response = await fetch(mediaUrl(url));
      if (!response.ok) throw new Error('download failed');
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = `${title.replace(/[^\p{L}\p{N}_-]+/gu, '_') || 'moodboard'}.${blob.type.split('/')[1] || 'webp'}`;
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch {
      setNotice('Не удалось скачать изображение.');
    }
  };

  if (query.isPending)
    return (
      <main className="page-shell">
        <Loading />
      </main>
    );
  if (query.isError)
    return (
      <main className="page-shell">
        <ErrorState error={query.error} />
      </main>
    );
  const card = query.data;
  return (
    <main className="page-shell">
      <Link className={s.back} to={routes.home}>
        <ArrowLeft size={16} /> Все изображения
      </Link>
      <div className={s.hero}>
        <div className={s.media}>
          {card.image_url ? (
            <img src={mediaUrl(card.image_url)} alt={card.title} width={card.width} height={card.height} />
          ) : (
            <div className={s.mediaMissing}>
              <ImageIcon size={64} />
            </div>
          )}
        </div>
        <div className={s.body}>
          <span className="page-eyebrow">Из коллекции вдохновения</span>
          <h1 className={s.title}>{card.title}</h1>
          <Link className={s.author} to={routes.profile(card.author_username)}>
            <span className={s.avatar}>{card.author_username[0]?.toUpperCase() ?? 'M'}</span>
            <span>
              @{card.author_username}
              <span className={s.date}>{formatDate(card.created_at)}</span>
            </span>
          </Link>
          {card.description && <p className={s.description}>{card.description}</p>}
          {!!card.tags.length && (
            <div className={s.tagList}>
              {card.tags.map((tag) => (
                <Link className={s.tag} key={tag} to={routes.tag(tag)}>
                  #{tag}
                </Link>
              ))}
            </div>
          )}
          <div className={s.likes}>
            <LikeButton id={card.id} count={card.likes_count} />
          </div>
          {notice && <Alert>{notice}</Alert>}
          <div className={s.actions}>
            <Button onClick={openSave}>
              <BookmarkPlus size={17} />В коллекцию
            </Button>
            <Button variant="outline" onClick={() => void download(card.image_url, card.title)}>
              <Download size={17} />
              Скачать
            </Button>
            <Button variant="outline" onClick={() => void share()}>
              <Share2 size={17} />
              Поделиться
            </Button>
            {user?.id === card.author_id && (
              <Link to={editCardRoute(card.id)}>
                <Button variant="ghost">Редактировать</Button>
              </Link>
            )}
          </div>
          <p className={s.note}>
            Изображение {card.width} × {card.height} пикселей
          </p>
        </div>
      </div>
      {!!card.tags.length && (
        <section className={s.related}>
          <h2>Больше идей по тегу «{card.tags[0]}»</h2>
          <FeedView tag={card.tags[0]} />
        </section>
      )}
      {saveOpen && <SaveDialog cardId={card.id} onClose={() => setSaveOpen(false)} />}
    </main>
  );
}
