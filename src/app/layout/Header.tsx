import { useEffect, useState, type FormEvent } from 'react';
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Bookmark, ImagePlus, LayoutGrid, Menu, Search, Tags, UserRound, X } from 'lucide-react';
import { mediaUrl } from '@/shared/api/client';
import { routes } from '@/shared/config/routes';
import { useAuth } from '@/modules/auth';
import s from './Header.module.scss';

function SearchBar() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [value, setValue] = useState(params.get('q') ?? '');

  useEffect(() => {
    setValue(params.get('q') ?? '');
  }, [params]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const search = value.trim();
    void navigate(search ? `${routes.home}?q=${encodeURIComponent(search)}` : routes.home);
  };

  return (
    <form className={s.search} onSubmit={submit} role="search">
      <Search size={18} aria-hidden="true" />
      <input
        className={s.searchInput}
        type="search"
        aria-label="Поиск изображений"
        placeholder="Найти изображения, идеи, теги..."
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <button className={s.searchSubmit} type="submit" aria-label="Искать">
        <Search size={17} aria-hidden="true" />
      </button>
    </form>
  );
}

export function Header() {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <header className={s.header}>
      <div className={s.inner}>
        <Link className={s.brand} to={routes.home} aria-label="Moodboard — на главную">
          <span className={s.mark}>m.</span>
          <span>moodboard</span>
        </Link>

        <div className={s.desktopSearch}>
          <SearchBar />
        </div>

        <nav className={s.navigation} aria-label="Основная навигация">
          <NavLink className={({ isActive }) => `${s.navLink} ${isActive ? s.active : ''}`} to={routes.tags}>
            Теги
          </NavLink>
          <NavLink className={({ isActive }) => `${s.navLink} ${isActive ? s.active : ''}`} to={routes.collections}>
            Коллекции
          </NavLink>
          {isAuthenticated ? (
            <Link to={routes.upload} className={s.uploadLink}>
              <ImagePlus size={16} aria-hidden="true" /> Загрузить
            </Link>
          ) : (
            <Link to={routes.login} className={s.uploadLink}>
              Войти
            </Link>
          )}
        </nav>

        <Link
          className={s.avatar}
          to={user ? routes.profile(user.username) : routes.login}
          aria-label={user ? 'Мой профиль' : 'Войти в аккаунт'}
        >
          {user?.avatar_url ? <img src={mediaUrl(user.avatar_url)} alt="" /> : <UserRound size={20} />}
        </Link>

        <button
          className={s.menuToggle}
          type="button"
          aria-expanded={menuOpen}
          aria-controls="moodboard-mobile-nav"
          aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <nav
        id="moodboard-mobile-nav"
        className={`${s.mobileMenu} ${menuOpen ? s.mobileMenuOpen : ''}`}
        aria-label="Мобильная навигация"
        inert={!menuOpen}
      >
        <NavLink to={routes.home} onClick={() => setMenuOpen(false)}>
          <LayoutGrid size={18} /> Главная
        </NavLink>
        <NavLink to={routes.tags} onClick={() => setMenuOpen(false)}>
          <Tags size={18} /> Теги
        </NavLink>
        <NavLink to={routes.collections} onClick={() => setMenuOpen(false)}>
          <Bookmark size={18} /> Коллекции
        </NavLink>
        {isAuthenticated ? (
          <>
            <NavLink to={routes.myCards} onClick={() => setMenuOpen(false)}>
              <LayoutGrid size={18} /> Мои карточки
            </NavLink>
            <NavLink to={routes.upload} onClick={() => setMenuOpen(false)}>
              <ImagePlus size={18} /> Загрузить изображение
            </NavLink>
            {user && (
              <NavLink to={routes.profile(user.username)} onClick={() => setMenuOpen(false)}>
                <UserRound size={18} /> Профиль
              </NavLink>
            )}
          </>
        ) : (
          <NavLink to={routes.login} onClick={() => setMenuOpen(false)}>
            <UserRound size={18} /> Войти
          </NavLink>
        )}
      </nav>

      <div className={s.mobileSearch}>
        <SearchBar />
      </div>
    </header>
  );
}
