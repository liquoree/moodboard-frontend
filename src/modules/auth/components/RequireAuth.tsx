import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { routes } from '../../../shared/config/routes.ts';
import { Loading } from '../../../shared/ui';
import { useAuth } from '../context/AuthProvider.tsx';

export function RequireAuth() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  if (isLoading) return <Loading label="Проверяем вход" />;
  if (!isAuthenticated) return <Navigate to={routes.login} replace state={{ from: location.pathname }} />;
  return <Outlet />;
}
