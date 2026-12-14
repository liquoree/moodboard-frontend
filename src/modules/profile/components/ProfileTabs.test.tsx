import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ProfileTabs } from './ProfileTabs';

function renderTabs(activeTab: 'posts' | 'liked') {
  return render(
    <MemoryRouter>
      <ProfileTabs username="author_1" activeTab={activeTab} />
    </MemoryRouter>,
  );
}

describe('ProfileTabs', () => {
  it('links to separate addresses for posts and liked cards', () => {
    renderTabs('posts');
    expect(screen.getByRole('link', { name: 'Публикации' })).toHaveAttribute('href', '/profile/author_1');
    expect(screen.getByRole('link', { name: 'Мне понравилось' })).toHaveAttribute(
      'href',
      '/profile/author_1?tab=liked',
    );
  });

  it('highlights the current profile section', () => {
    renderTabs('liked');
    expect(screen.getByRole('link', { name: 'Мне понравилось' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Публикации' })).not.toHaveAttribute('aria-current');
  });
});
