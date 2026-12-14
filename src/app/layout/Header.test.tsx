import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { Header } from './Header';

vi.mock('@/modules/auth', () => ({
  useAuth: () => ({ user: null, isAuthenticated: false }),
}));

function renderHeader() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Header />
    </MemoryRouter>,
  );
}

describe('Header', () => {
  it('provides a separate route to each main section in the mobile menu', () => {
    renderHeader();
    const toggle = screen.getByLabelText('Открыть меню');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggle);
    expect(screen.getByLabelText('Закрыть меню')).toHaveAttribute('aria-expanded', 'true');
    const nav = document.getElementById('moodboard-mobile-nav');
    expect(nav).toHaveTextContent('Коллекции');
    expect(nav).toHaveTextContent('Теги');
  });

  it('closes the mobile menu after selecting another route', () => {
    renderHeader();
    fireEvent.click(screen.getByLabelText('Открыть меню'));
    const nav = document.getElementById('moodboard-mobile-nav');
    const tagsLink = nav?.querySelector('a[href="/tags"]');
    expect(tagsLink).toBeTruthy();
    fireEvent.click(tagsLink!);
    expect(nav).toHaveAttribute('inert');
    expect(screen.getByLabelText('Открыть меню')).toHaveAttribute('aria-expanded', 'false');
  });
});
