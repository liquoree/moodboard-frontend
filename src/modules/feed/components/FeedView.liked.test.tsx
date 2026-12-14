import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cardApi } from '@/modules/cards';
import { FeedView } from './FeedView';

vi.mock('@/modules/cards', () => ({
  cardApi: {
    liked: vi.fn(),
    mine: vi.fn(),
    byTag: vi.fn(),
    list: vi.fn(),
  },
  CardGrid: ({ cards }: { cards: Array<{ title: string }> }) => (
    <div>
      {cards.map((card) => (
        <span key={card.title}>{card.title}</span>
      ))}
    </div>
  ),
}));

function renderFeed() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <MemoryRouter>
      <QueryClientProvider client={queryClient}>
        <FeedView likedOnly />
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

describe('liked feed', () => {
  beforeEach(() => vi.clearAllMocks());

  it('loads liked cards instead of the public feed', async () => {
    vi.mocked(cardApi.liked).mockResolvedValue({
      items: [{ id: 'card-1', title: 'Голубая геометрия' } as Awaited<ReturnType<typeof cardApi.get>>],
      next_cursor: null,
    });
    renderFeed();
    expect(await screen.findByText('Голубая геометрия')).toBeInTheDocument();
    expect(cardApi.liked).toHaveBeenCalledWith(undefined);
    expect(cardApi.list).not.toHaveBeenCalled();
  });

  it('shows a dedicated empty state when no likes exist', async () => {
    vi.mocked(cardApi.liked).mockResolvedValue({ items: [], next_cursor: null });
    renderFeed();
    await waitFor(() => expect(screen.getByText('Пока нет понравившихся карточек')).toBeInTheDocument());
  });
});
