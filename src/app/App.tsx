import { useEffect } from 'react';
import { createBrowserRouter, Link, Outlet, RouterProvider, useLocation } from 'react-router-dom';
import { RequireAuth } from '../modules/auth';
import { Header } from './layout/Header.tsx';
import { HomePage } from '../modules/feed';
import { TagsPage, TagPage } from '../modules/tags';
import { CardPage } from '../modules/cards';
import { LoginPage, RegisterPage } from '../modules/auth';
import { CardEditPage } from '../modules/cards';
import { MyCardsPage } from '../modules/cards';
import { CollectionPage, CollectionsPage } from '../modules/collections';
import { ProfileEditPage, ProfilePage } from '../modules/profile';
import { UploadPage } from '../modules/upload';
import { NotFoundPage } from './pages/NotFoundPage.tsx';
import { routes } from '../shared/config/routes.ts';
import s from './App.module.scss';

function ScrollRestoration() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function AppLayout() {
  return (
    <div className={s.app}>
      <ScrollRestoration />
      <Header />
      <div className={s.content}>
        <Outlet />
      </div>
      <footer className={s.footer}>
        <div className={s.footerInner}>
          <span>© {new Date().getFullYear()} Moodboard. Место для новых идей.</span>
          <div>
            <Link to={routes.home}>Главная</Link>
            <Link to={routes.tags}>Теги</Link>
            <Link to={routes.collections}>Коллекции</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: routes.home, element: <HomePage /> },
      { path: routes.tags, element: <TagsPage /> },
      { path: '/tags/:name', element: <TagPage /> },
      { path: '/cards/:cardId', element: <CardPage /> },
      { path: routes.collections, element: <CollectionsPage /> },
      { path: '/collections/:collectionId', element: <CollectionPage /> },
      { path: '/profile/:username', element: <ProfilePage /> },
      { path: routes.login, element: <LoginPage /> },
      { path: routes.register, element: <RegisterPage /> },
      {
        element: <RequireAuth />,
        children: [
          { path: routes.upload, element: <UploadPage /> },
          { path: routes.myCards, element: <MyCardsPage /> },
          { path: '/cards/:cardId/edit', element: <CardEditPage /> },
          { path: routes.editProfile, element: <ProfileEditPage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
