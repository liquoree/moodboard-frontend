import type { Profile } from '../types/profile.types.ts';
import s from './ProfileStats.module.scss';

export function ProfileStats({ stats }: { stats: Profile['stats'] }) {
  return (
    <div className={s.grid}>
      <div className={s.stat}>
        <strong>{stats.cards_count}</strong>
        <span>Публикаций</span>
      </div>
      <div className={s.stat}>
        <strong>{stats.likes_received}</strong>
        <span>Получено лайков</span>
      </div>
      <div className={s.stat}>
        <strong>{stats.public_collections_count}</strong>
        <span>Публичных коллекций</span>
      </div>
    </div>
  );
}
