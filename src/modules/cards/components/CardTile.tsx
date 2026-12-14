import { useLayoutEffect, useRef, useState } from 'react';
import { BookmarkPlus, ImageIcon } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/modules/auth';
import { SaveDialog } from '@/modules/collections';
import { mediaUrl } from '@/shared/api/client';
import { routes } from '@/shared/config/routes';
import type { Card } from '../types/card.types';
import { LikeButton } from './LikeButton';
import s from './CardTile.module.scss';

export function CardGrid({ cards }: { cards: Card[] }) {
  const gridRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const updateLayout = () => {
      const styles = getComputedStyle(grid);
      const rowHeight = Number.parseFloat(styles.gridAutoRows) || 4;
      const gap = Number.parseFloat(styles.getPropertyValue('--masonry-gap')) || 18;

      for (const cell of grid.children) {
        if (!(cell instanceof HTMLElement)) continue;

        const tile = cell.firstElementChild;
        if (!(tile instanceof HTMLElement)) continue;

        const height = tile.getBoundingClientRect().height;
        const span = Math.max(1, Math.ceil((height + gap) / rowHeight));
        const value = `span ${span}`;

        if (cell.style.gridRowEnd !== value) {
          cell.style.gridRowEnd = value;
        }
      }
    };

    updateLayout();

    if (typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(updateLayout);

    for (const cell of grid.children) {
      if (cell.firstElementChild) {
        observer.observe(cell.firstElementChild);
      }
    }

    return () => observer.disconnect();
  }, [cards]);

  return (
    <div ref={gridRef} className={s.grid}>
      {cards.map((card) => (
        <div className={s.gridItem} key={card.id}>
          <CardTile card={card} />
        </div>
      ))}
    </div>
  );
}

export function CardTile({ card }: { card: Card }) {
  const [saveOpen, setSaveOpen] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const openSave = () => {
    if (!isAuthenticated) {
      void navigate(routes.login, { state: { from: location.pathname } });
      return;
    }
    setSaveOpen(true);
  };

  return (
    <article className={s.tile}>
      <div className={s.media}>
        <Link to={routes.card(card.id)} aria-label={`Открыть карточку «${card.title}»`}>
          {card.preview_url && !imageFailed ? (
            <img
              className={s.image}
              src={mediaUrl(card.preview_url)}
              alt={card.title}
              loading="lazy"
              decoding="async"
              width={card.width}
              height={card.height}
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div className={s.imageMissing}>
              <ImageIcon size={38} aria-hidden="true" />
            </div>
          )}
        </Link>
        <div className={s.hoverActions}>
          <button type="button" className={s.hoverButton} onClick={openSave}>
            <BookmarkPlus size={16} aria-hidden="true" /> Сохранить
          </button>
        </div>
      </div>
      <div className={s.body}>
        <Link className={s.title} to={routes.card(card.id)}>
          {card.title}
        </Link>
        <Link to={routes.profile(card.author_username)} className={s.author}>
          <span className={s.avatar}>{card.author_username[0]?.toUpperCase() ?? 'M'}</span>
          <span>@{card.author_username}</span>
        </Link>
        {card.description && <p className={s.description}>{card.description}</p>}
        <div className={s.foot}>
          <div className={s.footTags}>
            {card.tags.slice(0, 2).map((tag) => (
              <Link className={s.tag} key={tag} to={routes.tag(tag)}>
                #{tag}
              </Link>
            ))}
          </div>
          <LikeButton id={card.id} count={card.likes_count} />
        </div>
      </div>
      {saveOpen && <SaveDialog cardId={card.id} onClose={() => setSaveOpen(false)} />}
    </article>
  );
}
