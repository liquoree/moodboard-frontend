import { Link } from 'react-router-dom';
import { routes } from '../../shared/config/routes.ts';
import { Button } from '../../shared/ui';

export function NotFoundPage() {
  return (
    <main className="page-shell" style={{ textAlign: 'center', paddingBlock: 120 }}>
      <span className="page-eyebrow">Ошибка 404</span>
      <h1 className="page-title">Такой страницы нет</h1>
      <p className="page-description" style={{ margin: '0 auto 24px' }}>
        Возможно, ссылка устарела или адрес введён неверно.
      </p>
      <Link to={routes.home}>
        <Button>Вернуться на главную</Button>
      </Link>
    </main>
  );
}
