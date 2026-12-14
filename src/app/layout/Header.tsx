import { useEffect, useState, type FormEvent } from 'react';
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router-dom';
import { ImagePlus, Search, UserRound } from 'lucide-react';
import { mediaUrl } from '../../shared/api/client.ts';
import { routes } from '../../shared/config/routes.ts';
import { Button } from '../../shared/ui';
import { useAuth } from '../../modules/auth';
import s from './Header.module.scss';

function SearchBar() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [value, setValue] = useState(params.get('q') ?? '');
  useEffect(() => { setValue(params.get('q') ?? ''); }, [params]);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    void navigate(value.trim() ? `/?q=${encodeURIComponent(value.trim())}` : routes.home);
  };
  return <form className={s.search} onSubmit={submit} role="search"><Search size={17} />
    <input className={s.searchInput} type="search" aria-label="Поиск карточек" placeholder="Поиск идей, авторов, тегов..."
      value={value} onChange={(event) => setValue(event.target.value)} />
  </form>;
}

export function Header() {
  const { user, isAuthenticated } = useAuth();
  return (
    <header className={s.header}>
      <div className={s.inner}>
        <Link className={s.brand} to={routes.home} aria-label="Moodboard — на главную"><span className={s.mark}>m.</span>moodboard</Link>
        <SearchBar />
        <nav className={s.navigation} aria-label="Главная навигация">
          <NavLink className={({ isActive }) => `${s.navLink} ${isActive ? s.active : ''}`} to={routes.tags}>Теги</NavLink>
          <NavLink className={({ isActive }) => `${s.navLink} ${isActive ? s.active : ''}`} to={routes.collections}>Коллекции</NavLink>
          {isAuthenticated ? <Link to={routes.upload}><Button size="small"><ImagePlus size={16} />Загрузить</Button></Link>
            : <Link to={routes.login}><Button size="small">Войти</Button></Link>}
          <Link className={s.avatar} to={user ? routes.profile(user.username) : routes.login}
            aria-label={user ? 'Мой профиль' : 'Войти в аккаунт'}>
            {user?.avatar_url ? <img src={mediaUrl(user.avatar_url)} alt="" /> : <UserRound size={20} />}
          </Link>
        </nav>
        <div className={s.mobileSearch}><SearchBar /></div>
      </div>
    </header>
  );
}
