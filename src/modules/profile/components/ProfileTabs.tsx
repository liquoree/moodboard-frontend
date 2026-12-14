import { Heart, Images } from 'lucide-react';
import { Link } from 'react-router-dom';
import { routes } from '@/shared/config/routes';
import s from './ProfileTabs.module.scss';

export type ProfileTab = 'posts' | 'liked';

export function ProfileTabs({ username, activeTab }: { username: string; activeTab: ProfileTab }) {
  const baseUrl = routes.profile(username);

  return (
    <nav className={s.tabs} aria-label="Разделы моего профиля">
      <Link
        to={baseUrl}
        className={`${s.tab} ${activeTab === 'posts' ? s.active : ''}`}
        aria-current={activeTab === 'posts' ? 'page' : undefined}
      >
        <Images size={17} aria-hidden="true" />
        Публикации
      </Link>
      <Link
        to={`${baseUrl}?tab=liked`}
        className={`${s.tab} ${activeTab === 'liked' ? s.active : ''}`}
        aria-current={activeTab === 'liked' ? 'page' : undefined}
      >
        <Heart size={17} aria-hidden="true" />
        Мне понравилось
      </Link>
    </nav>
  );
}
