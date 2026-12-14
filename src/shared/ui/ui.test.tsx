import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Field, Modal, SkeletonGrid } from './index';

afterEach(() => {
  cleanup();
  document.body.style.overflow = '';
});

describe('shared UI', () => {
  it('creates distinct field ids for inputs with the same name', () => {
    render(
      <>
        <Field name="title" label="Первое название" />
        <Field name="title" label="Второе название" />
      </>,
    );
    expect(screen.getByLabelText('Первое название').id).not.toBe(screen.getByLabelText('Второе название').id);
  });

  it('shows accessible placeholders during feed loading', () => {
    const { container } = render(<SkeletonGrid count={4} />);
    expect(screen.getByRole('status', { name: 'Загружаем изображения' })).toBeInTheDocument();
    expect(container.querySelectorAll('[aria-hidden="true"]')).toHaveLength(4);
  });

  it('closes the dialog with Escape and keeps the background from scrolling', () => {
    const onClose = vi.fn();
    render(
      <Modal title="Новая коллекция" onClose={onClose}>
        <button>Сохранить</button>
      </Modal>,
    );
    expect(screen.getByRole('dialog', { name: 'Новая коллекция' })).toBeInTheDocument();
    expect(document.body.style.overflow).toBe('hidden');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('returns focus to the control that opened the dialog', () => {
    const trigger = document.createElement('button');
    document.body.appendChild(trigger);
    trigger.focus();
    const { unmount } = render(
      <Modal title="Добавить" onClose={() => undefined}>
        Содержимое
      </Modal>,
    );
    expect(screen.getByRole('button', { name: 'Закрыть' })).toHaveFocus();
    unmount();
    expect(trigger).toHaveFocus();
    expect(document.body.style.overflow).toBe('');
    trigger.remove();
  });

  it('keeps focus inside the modal when tabbing', () => {
    render(
      <Modal title="Редактирование" onClose={() => undefined}>
        <button>Сохранить</button>
      </Modal>,
    );
    const close = screen.getByRole('button', { name: 'Закрыть' });
    const save = screen.getByRole('button', { name: 'Сохранить' });
    close.focus();
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(save).toHaveFocus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(close).toHaveFocus();
  });
});
