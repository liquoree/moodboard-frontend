import { useState } from 'react';
import { BookmarkPlus, ImageIcon } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/modules/auth';
import { SaveDialog } from '@/modules/collections';
import { mediaUrl } from '../../../shared/api/client.ts';
import { routes } from '../../../shared/config/routes.ts';
import type { Card } from '../types/card.types.ts';
import { LikeButton } from './LikeButton.tsx';
import s from './CardTile.module.scss';

export function CardGrid({ cards }: { cards: Card[] }) {
  return <div className={s.grid}>{cards.map((card) => <CardTile key={card.id} card={card} />)}</div>;
}

export function CardTile({ card }: { card: Card }) {
  const [saveOpen, setSaveOpen] = useState(false);
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const openSave = () => {
    if (!isAuthenticated) { void navigate(routes.login, { state: { from: location.pathname } }); return; }
    setSaveOpen(true);
  };

  return (
    <article className={s.tile}>
      <div className={s.media}>
        <Link to={routes.card(card.id)} aria-label={`Открыть карточку «${card.title}»`}>
          {card.preview_url ? (
            <img className={s.image} src={mediaUrl(card.preview_url)} alt={card.title} loading="lazy"
              width={card.width} height={card.height} />
          ) : <div className={s.imageMissing}><ImageIcon size={38} /></div>}
        </Link>
        <div className={s.hoverActions}><button type="button" className={s.hoverButton} onClick={openSave}>
          <BookmarkPlus size={16} /> Сохранить
        </button></div>
      </div>
      <div className={s.body}>
        <Link className={s.title} to={routes.card(card.id)}>{card.title}</Link>
        <Link to={routes.profile(card.author_username)} className={s.author}>
          <span className={s.avatar}>{card.author_username[0]?.toUpperCase() ?? 'M'}</span>
          <span>@{card.author_username}</span>
        </Link>
        {card.description && <p className={s.description}>{card.description}</p>}
        <div className={s.foot}>
          <div className={s.footTags}>{card.tags.slice(0, 2).map((tag) => (
            <Link className={s.tag} key={tag} to={routes.tag(tag)}>#{tag}</Link>
          ))}</div>
          <LikeButton id={card.id} count={card.likes_count} />
        </div>
      </div>
      {saveOpen && <SaveDialog cardId={card.id} onClose={() => setSaveOpen(false)} />}
    </article>
  );
}
