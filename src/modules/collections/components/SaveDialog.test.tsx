import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '@/shared/ui/toast';
import type { Collection } from '../types/collection.types';
import { SaveDialog } from './SaveDialog';

const mocks = vi.hoisted(() => ({
  loadSaveTargets: vi.fn(),
  create: vi.fn(),
  saveCard: vi.fn(),
}));

vi.mock('../api/save-targets.api', () => ({ loadSaveTargets: mocks.loadSaveTargets }));
vi.mock('../api/collections.api', () => ({
  collectionApi: { create: mocks.create, saveCard: mocks.saveCard },
}));

const savedCollection: Collection = {
  id: 'existing',
  owner_id: 'user',
  owner_username: 'author',
  title: 'Синяя',
  is_public: false,
  cover_url: null,
  cards_count: 1,
  created_at: '2026-12-01T10:00:00Z',
};
const otherCollection: Collection = {
  ...savedCollection,
  id: 'another',
  title: 'Вдохновение',
  cards_count: 3,
};

function mountDialog() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, staleTime: Infinity },
      mutations: { retry: false },
    },
  });
  const onClose = vi.fn();
  function Harness() {
    const [open, setOpen] = useState(true);
    return (
      open && (
        <SaveDialog
          cardId="card-1"
          onClose={() => {
            onClose();
            setOpen(false);
          }}
        />
      )
    );
  }
  render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <Harness />
      </ToastProvider>
    </QueryClientProvider>,
  );
  return { onClose };
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.loadSaveTargets.mockResolvedValue([
    { collection: savedCollection, isSaved: true },
    { collection: otherCollection, isSaved: false },
  ]);
  mocks.saveCard.mockResolvedValue({});
  mocks.create.mockResolvedValue({ ...savedCollection, id: 'new-id', title: 'Новая идея' });
});

afterEach(() => cleanup());

describe('SaveDialog', () => {
  it('highlights existing membership and still lets the user save to a different collection', async () => {
    const { onClose } = mountDialog();
    const existing = await screen.findByRole('button', { name: 'Уже сохранено в коллекцию «Синяя»' });
    expect(existing).toBeDisabled();
    expect(existing.className).toContain('saved');
    expect(screen.getByText('Сохранено')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Сохранить в коллекцию «Вдохновение»' }));
    await waitFor(() => expect(mocks.saveCard).toHaveBeenCalledWith('another', 'card-1'));
    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Сохранено в коллекцию «Вдохновение».');
  });

  it('creates a new private collection, saves the card and closes the dialog', async () => {
    const { onClose } = mountDialog();
    await screen.findByRole('button', { name: 'Уже сохранено в коллекцию «Синяя»' });
    fireEvent.click(screen.getByRole('button', { name: 'Новая коллекция' }));
    fireEvent.change(screen.getByLabelText('Название новой коллекции'), { target: { value: 'Новая идея' } });
    fireEvent.click(screen.getByRole('button', { name: 'Создать и сохранить' }));
    await waitFor(() => expect(mocks.create).toHaveBeenCalledWith('Новая идея', false));
    await waitFor(() => expect(mocks.saveCard).toHaveBeenCalledWith('new-id', 'card-1'));
    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
    expect(screen.getByRole('status')).toHaveTextContent('Коллекция «Новая идея» создана, карточка сохранена.');
  });

  it('keeps the dialog open when saving fails', async () => {
    mocks.saveCard.mockRejectedValueOnce(new Error('Ошибка сети'));
    const { onClose } = mountDialog();
    await screen.findByRole('button', { name: 'Сохранить в коллекцию «Вдохновение»' });
    fireEvent.click(screen.getByRole('button', { name: 'Сохранить в коллекцию «Вдохновение»' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Ошибка сети');
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('shows a partial failure instead of silently creating another collection', async () => {
    mocks.saveCard.mockRejectedValueOnce(new Error('Ошибка сети'));
    const { onClose } = mountDialog();
    await screen.findByRole('button', { name: 'Сохранить в коллекцию «Вдохновение»' });
    fireEvent.click(screen.getByRole('button', { name: 'Новая коллекция' }));
    fireEvent.change(screen.getByLabelText('Название новой коллекции'), { target: { value: 'Новая идея' } });
    fireEvent.click(screen.getByRole('button', { name: 'Создать и сохранить' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Коллекция создана, но карточка не сохранилась');
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Создать и сохранить' })).not.toBeInTheDocument();
  });
});
