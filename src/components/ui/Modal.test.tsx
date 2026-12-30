import React, { useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import Modal from './Modal';

const Harness = ({ onClose }: { onClose?: () => void }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Открыть
      </button>
      {open && (
        <Modal
          title="Проверка"
          onClose={() => {
            setOpen(false);
            onClose?.();
          }}
        >
          <button type="button">Внутри</button>
        </Modal>
      )}
    </>
  );
};

describe('Modal', () => {
  it('renders a labelled modal dialog and moves focus into it', () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole('button', { name: 'Открыть' }));

    const dialog = screen.getByRole('dialog', { name: 'Проверка' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveFocus();
  });

  it('closes on Escape and returns focus to the trigger', async () => {
    const onClose = jest.fn();
    render(<Harness onClose={onClose} />);
    const trigger = screen.getByRole('button', { name: 'Открыть' });
    trigger.focus();
    fireEvent.click(trigger);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(trigger).toHaveFocus();
  });

  it('closes when the backdrop is pressed but not when the panel is pressed', () => {
    const onClose = jest.fn();
    render(
      <Modal title="Проверка" onClose={onClose}>
        <button type="button">Внутри</button>
      </Modal>
    );

    fireEvent.mouseDown(screen.getByRole('button', { name: 'Внутри' }));
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.mouseDown(screen.getByRole('dialog').parentElement as HTMLElement);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('keeps Tab focus inside the dialog', () => {
    render(
      <Modal title="Проверка" onClose={() => undefined}>
        <button type="button">Первый</button>
        <button type="button">Последний</button>
      </Modal>
    );

    const close = screen.getByRole('button', { name: 'Закрыть' });
    const last = screen.getByRole('button', { name: 'Последний' });

    last.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(close).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(last).toHaveFocus();
  });
});
