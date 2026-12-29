import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Combobox } from './Combobox';
import type { ComboboxItem } from './Combobox.types';

const items: ComboboxItem[] = [
  { id: '1', label: 'Alpha', value: 'A1' },
  { id: '2', label: 'Beta', value: 'B2' },
  { id: '3', label: 'Gamma' },
];

describe('Combobox', () => {
  it('opens list and selects an item', () => {
    const onSelect = jest.fn();
    render(<Combobox label="Search" placeholder="Search" items={items} onSelect={onSelect} />);

    const input = screen.getByRole('combobox');
    fireEvent.change(input, { target: { value: 'a' } });

    const listbox = screen.getByRole('listbox');
    expect(listbox).toBeInTheDocument();

    const options = screen.getAllByRole('option');
    fireEvent.click(options[0]);
    expect(onSelect).toHaveBeenCalledWith(items[0]);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('updates aria-activedescendant on keyboard navigation', () => {
    render(<Combobox label="Search" placeholder="Search" items={items} />);
    const input = screen.getByRole('combobox');
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'a' } });

    const options = screen.getAllByRole('option');
    expect(input).toHaveAttribute('aria-activedescendant', options[0].id);

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(input).toHaveAttribute('aria-activedescendant', options[1].id);
  });

  it('loads options with debounce and shows error on failure', async () => {
    jest.useFakeTimers();
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    const loadOptions = jest.fn(async () => {
      throw new Error('load failed');
    });

    render(
      <Combobox label="Search" placeholder="Search" loadOptions={loadOptions} debounceMs={300} />
    );

    const input = screen.getByRole('combobox');
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'a' } });

    await act(async () => {
      jest.advanceTimersByTime(300);
    });

    await waitFor(() => {
      expect(loadOptions).toHaveBeenCalledWith('a');
    });

    await waitFor(() => {
      expect(input).toHaveClass('itdo-input--error');
    });

    await waitFor(() => {
      const status = screen.getByText('Failed to load results');
      expect(status).toHaveClass('itdo-combobox__status--error');
      expect(
        screen.queryByText('Failed to load results', { selector: '.itdo-form-field__message' })
      ).not.toBeInTheDocument();
    });

    consoleError.mockRestore();
    jest.useRealTimers();
  });
});

describe('Combobox keyboard and popup contract', () => {
  it('exposes only mounted options and leaves the tab sequence on the input', () => {
    render(<Combobox label="部署" items={items} />);
    const input = screen.getByRole('combobox');
    expect(input).not.toHaveAttribute('aria-controls');
    fireEvent.focus(input);
    const list = screen.getByRole('listbox', { name: '部署' });
    expect(input).toHaveAttribute('aria-controls', list.id);
    for (const option of screen.getAllByRole('option')) expect(option.tabIndex).toBe(-1);
    expect(fireEvent.keyDown(input, { key: 'Tab' })).toBe(true);
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(input).not.toHaveAttribute('aria-activedescendant');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    fireEvent.click(input);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    fireEvent.blur(input);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('does not select hidden results while loading and closes an empty popup with Escape', () => {
    const onSelect = jest.fn();
    const { rerender } = render(
      <Combobox label="部署" items={items} loading onSelect={onSelect} />,
    );
    const input = screen.getByRole('combobox');
    fireEvent.focus(input);
    expect(input).toHaveAccessibleDescription('Loading...');
    expect(input).not.toHaveAttribute('aria-activedescendant');
    expect(input).not.toHaveAttribute('aria-controls');
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onSelect).not.toHaveBeenCalled();
    rerender(<Combobox label="部署" items={[]} emptyMessage="該当なし" />);
    expect(input).toHaveAccessibleDescription('該当なし');
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(input).not.toHaveAttribute('aria-describedby');
  });

  it('ignores IME conversion keys and respects caller cancellation', () => {
    const onSelect = jest.fn();
    render(
      <Combobox
        label="部署"
        items={items}
        onSelect={onSelect}
        inputProps={{
          onKeyDown: (event) => {
            if (event.key === 'ArrowDown') event.preventDefault();
          },
        }}
      />,
    );
    const input = screen.getByRole('combobox');
    fireEvent.focus(input);
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
    fireEvent.keyDown(input, { key: 'Enter', keyCode: 229 });
    fireEvent.keyDown(input, { key: 'Escape', isComposing: true });
    expect(onSelect).not.toHaveBeenCalled();
    expect(input).toHaveAttribute('aria-expanded', 'true');
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onSelect).toHaveBeenCalledWith(items[0]);
  });

  it('invalidates old results immediately when a new query starts, including debounce', async () => {
    const loadOptions = jest.fn().mockResolvedValueOnce(items).mockResolvedValueOnce([items[2]]);
    const onSelect = jest.fn();
    render(<Combobox label="部署" loadOptions={loadOptions} debounceMs={10} onSelect={onSelect} />);
    const input = screen.getByRole('combobox');
    fireEvent.focus(input);
    await screen.findByRole('listbox');
    fireEvent.change(input, { target: { value: 'G' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onSelect).not.toHaveBeenCalled();
    expect(input).toHaveAttribute('aria-busy', 'true');
    await screen.findByRole('option');
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onSelect).toHaveBeenCalledWith(items[2]);
  });
});

it('localizes pending feedback and detaches popup references when disabled', () => {
  const { rerender } = render(
    <Combobox label="担当者" loading loadingMessage="検索しています" items={items} />
  );
  const input = screen.getByRole('combobox');
  fireEvent.focus(input);
  expect(input).toHaveAccessibleDescription('検索しています');
  rerender(<Combobox label="担当者" items={items} disabled />);
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  expect(input).not.toHaveAttribute('aria-describedby');
  rerender(<Combobox label="担当者" items={items} />);
  expect(input).toHaveAttribute('aria-expanded', 'false');
});
