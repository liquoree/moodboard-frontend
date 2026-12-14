import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Modal } from './index';

afterEach(() => cleanup());

describe('Modal portal', () => {
  it('renders outside a transformed and clipped card', () => {
    render(
      <article data-testid="card" style={{ transform: 'translateY(-2px)', overflow: 'hidden' }}>
        <Modal title="Сохранить в коллекцию" onClose={() => undefined}>
          <button type="button">Создать</button>
        </Modal>
      </article>,
    );

    const card = screen.getByTestId('card');
    const dialog = screen.getByRole('dialog', { name: 'Сохранить в коллекцию' });
    expect(card).not.toContainElement(dialog);
    expect(dialog.parentElement?.parentElement).toBe(document.body);
  });

  it('closes on backdrop click but not on dialog click', () => {
    const onClose = vi.fn();
    render(
      <Modal title="Коллекция" onClose={onClose}>
        <button type="button">Создать</button>
      </Modal>,
    );

    const dialog = screen.getByRole('dialog');
    fireEvent.mouseDown(dialog);
    expect(onClose).not.toHaveBeenCalled();

    const backdrop = dialog.parentElement;
    if (!backdrop) throw new Error('Modal backdrop not found');
    fireEvent.mouseDown(backdrop);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
