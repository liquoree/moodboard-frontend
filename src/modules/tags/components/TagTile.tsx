import { Hash } from 'lucide-react';
import { Link } from 'react-router-dom';
import { routes } from '../../../shared/config/routes.ts';
import type { Tag } from '../types/tag.types.ts';
import s from './TagTile.module.scss';

export function TagTile({ tag }: { tag: Tag }) {
  return (
    <Link to={routes.tag(tag.name)} className={s.tag}>
      <div className={s.icon}>
        <Hash size={20} />
      </div>
      <div>
        <div className={s.title}>{tag.name}</div>
        <div className={s.count}>{tag.cards_count} карточек</div>
      </div>
    </Link>
  );
}
