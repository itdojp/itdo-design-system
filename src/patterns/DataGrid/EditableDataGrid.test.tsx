import userEvent from '@testing-library/user-event';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { EditableDataGrid } from './EditableDataGrid';
import type { EditableDataGridColumnContract, EditableGridRowRecord } from '../../types';

type TestRow = EditableGridRowRecord & {
  member: string;
  hours: number;
  status: string;
};

const columns: EditableDataGridColumnContract<TestRow>[] = [
  {
    key: 'member',
    header: 'Member',
    editor: { type: 'text' },
    validator: (value) => (String(value ?? '').trim().length === 0 ? 'Member is required.' : null),
  },
  {
    key: 'hours',
    header: 'Hours',
    editor: { type: 'number', min: 0, max: 24, step: 0.5 },
    validator: (value) => (typeof value === 'number' && value > 0 ? null : 'Hours must be greater than 0.'),
  },
  {
    key: 'status',
    header: 'Status',
    editor: {
      type: 'select',
      options: [
        { label: 'Open', value: 'Open' },
        { label: 'Pending', value: 'Pending' },
      ],
    },
  },
];

const rows: TestRow[] = [
  { id: 'TS-001', member: 'Sato', hours: 7.5, status: 'Open' },
  { id: 'TS-002', member: 'Tanaka', hours: 8, status: 'Pending' },
];

describe('EditableDataGrid', () => {
  it('renders editors and saves dirty row', async () => {
    const onSaveRow = jest.fn().mockResolvedValue(undefined);

    render(<EditableDataGrid<TestRow> columns={columns} rows={rows} onSaveRow={onSaveRow} />);

    fireEvent.click(screen.getAllByRole('button', { name: 'Edit' })[0]);
    fireEvent.change(screen.getByLabelText('Hours for row TS-001'), { target: { value: '8.5' } });

    expect(screen.getByText('Unsaved changes')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(onSaveRow).toHaveBeenCalledWith(
        expect.objectContaining({
          rowId: 'TS-001',
          changedKeys: ['hours'],
        })
      );
    });
  });

  it('shows inline and summary errors when validation fails', async () => {
    const onSaveRow = jest.fn().mockResolvedValue(undefined);

    render(<EditableDataGrid<TestRow> columns={columns} rows={rows} onSaveRow={onSaveRow} />);

    fireEvent.click(screen.getAllByRole('button', { name: 'Edit' })[0]);
    fireEvent.change(screen.getByLabelText('Member for row TS-001'), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getAllByText('Member is required.')).toHaveLength(2);
    expect(screen.getByText('1 validation error(s)')).toBeInTheDocument();
    expect(onSaveRow).not.toHaveBeenCalled();
  });

  it('cancels row edit and restores read mode', () => {
    const onSaveRow = jest.fn().mockResolvedValue(undefined);

    render(<EditableDataGrid<TestRow> columns={columns} rows={rows} onSaveRow={onSaveRow} />);

    fireEvent.click(screen.getAllByRole('button', { name: 'Edit' })[0]);
    fireEvent.change(screen.getByLabelText('Member for row TS-001'), { target: { value: 'Updated' } });
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(screen.getByText('Sato')).toBeInTheDocument();
    expect(screen.queryByLabelText('Member for row TS-001')).not.toBeInTheDocument();
  });

  it('shows save failure and keeps edit mode when save rejects', async () => {
    const onSaveRow = jest.fn().mockRejectedValue(new Error('Backend unavailable'));

    render(<EditableDataGrid<TestRow> columns={columns} rows={rows} onSaveRow={onSaveRow} />);

    fireEvent.click(screen.getAllByRole('button', { name: 'Edit' })[0]);
    fireEvent.change(screen.getByLabelText('Hours for row TS-001'), { target: { value: '8.5' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(screen.getByText('Save failed: Backend unavailable')).toBeInTheDocument();
    });
    expect(screen.getByLabelText('Hours for row TS-001')).toBeInTheDocument();
  });

  it('disables row editing when onSaveRow is not provided', () => {
    render(<EditableDataGrid<TestRow> columns={columns} rows={rows} />);

    const editButtons = screen.getAllByRole('button', { name: 'Edit' });
    expect(editButtons[0]).toBeDisabled();
    expect(editButtons[1]).toBeDisabled();
  });
});

it('focuses the first error, scopes descriptions to each grid, and never submits the outer form', async () => {
  const user = userEvent.setup();
  const submit = jest.fn((event) => event.preventDefault());
  const save = jest.fn();
  render(
    <form onSubmit={submit}>
      {['A', 'B'].map((name) => (
        <EditableDataGrid key={name} caption={name} columns={columns} rows={rows} onSaveRow={save} />
      ))}
    </form>,
  );
  const ids = new Set<string>();
  for (const table of screen.getAllByRole('table')) {
    const grid = within(table);
    await user.click(grid.getAllByRole('button', { name: 'Edit' })[0]);
    expect(grid.getByRole('textbox')).toHaveFocus();
    const hours = grid.getByRole('spinbutton');
    await user.clear(hours);
    await user.click(grid.getByRole('button', { name: 'Save' }));
    expect(hours).toHaveFocus();
    expect(hours).toHaveAccessibleDescription('Hours must be greater than 0.');
    ids.add(hours.id);
  }
  expect(ids.size).toBe(2);
  await user.click(screen.getAllByRole('button', { name: 'Cancel' })[0]);
  expect(screen.getAllByRole('button', { name: 'Edit' })[0]).toHaveFocus();
  expect(submit).not.toHaveBeenCalled();
  expect(save).not.toHaveBeenCalled();
});

it('does not start a second save or take focus from another editor on completion', async () => {
  const user = userEvent.setup();
  let finish!: () => void;
  const save = jest.fn(() => new Promise<void>((resolve) => { finish = resolve; }));
  render(<EditableDataGrid columns={columns} rows={rows} onSaveRow={save} />);
  await user.click(screen.getAllByRole('button', { name: 'Edit' })[0]);
  await user.type(screen.getByRole('textbox'), ' A');
  const submit = screen.getByRole('button', { name: 'Save' });
  await user.dblClick(submit);
  expect(save).toHaveBeenCalledTimes(1);
  expect(submit).toHaveFocus();
  await user.click(screen.getByRole('button', { name: 'Edit' }));
  finish();
  await screen.findByText('Sato A');
  expect(screen.getByLabelText('Member for row TS-002')).toHaveFocus();
});
