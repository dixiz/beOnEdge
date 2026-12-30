import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import SegmentedControl from './SegmentedControl';
import ZoomControl from './ZoomControl';

describe('SegmentedControl', () => {
  it('renders a radio group with the current option checked', () => {
    render(
      <SegmentedControl
        label="Режим просмотра"
        value="all"
        options={[
          { value: 'all', label: 'Все дни' },
          { value: 'byDay', label: 'По дням' },
        ]}
        onChange={() => undefined}
      />
    );

    const group = screen.getByRole('radiogroup', { name: 'Режим просмотра' });
    expect(group).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Все дни' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'По дням' })).not.toBeChecked();
  });

  it('reports the selected option', () => {
    const onChange = jest.fn();
    render(
      <SegmentedControl
        label="Часовой пояс"
        value="msk"
        options={[
          { value: 'msk', label: 'МСК' },
          { value: 'local', label: 'Мой пояс' },
        ]}
        onChange={onChange}
      />
    );

    fireEvent.click(screen.getByRole('radio', { name: 'Мой пояс' }));
    expect(onChange).toHaveBeenCalledWith('local');
  });
});

describe('ZoomControl', () => {
  const renderZoom = (scale: number) => {
    const handlers = { onZoomIn: jest.fn(), onZoomOut: jest.fn(), onReset: jest.fn() };
    render(<ZoomControl scale={scale} {...handlers} />);
    return handlers;
  };

  it('shows the current scale and reports both step buttons', () => {
    const handlers = renderZoom(0.75);
    expect(screen.getByText('75%')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Увеличить масштаб/ }));
    fireEvent.click(screen.getByRole('button', { name: /Уменьшить масштаб/ }));
    expect(handlers.onZoomIn).toHaveBeenCalledTimes(1);
    expect(handlers.onZoomOut).toHaveBeenCalledTimes(1);
  });

  it('disables zooming out at the minimum', () => {
    renderZoom(0.4);
    expect(screen.getByRole('button', { name: /Уменьшить масштаб/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Увеличить масштаб/ })).toBeEnabled();
  });

  it('disables zooming in and reset at 100%', () => {
    renderZoom(1);
    expect(screen.getByRole('button', { name: /Увеличить масштаб/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Сбросить масштаб/ })).toBeDisabled();
  });

  it('calls reset from the percentage button', () => {
    const handlers = renderZoom(0.6);
    fireEvent.click(screen.getByRole('button', { name: /Сбросить масштаб/ }));
    expect(handlers.onReset).toHaveBeenCalledTimes(1);
  });
});
