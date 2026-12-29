import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { ConfirmActionDialog } from './ConfirmActionDialog';

describe('ConfirmActionDialog', () => {
  it('disables confirm when reason is required and empty', () => {
    render(
      <ConfirmActionDialog
        open
        title="Reject record?"
        requireReason
        onCancel={() => undefined}
        onConfirm={() => undefined}
      />
    );

    expect(screen.getByRole('button', { name: 'Confirm' })).toBeDisabled();
  });

  it('passes reason payload on confirm', () => {
    const onConfirm = jest.fn();

    render(
      <ConfirmActionDialog
        open
        title="Reject record?"
        requireReason
        confirmLabel="Reject"
        onCancel={() => undefined}
        onConfirm={onConfirm}
      />
    );

    fireEvent.change(screen.getByLabelText(/Reason/i), {
      target: { value: 'Missing attachment' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Reject' }));

    expect(onConfirm).toHaveBeenCalledWith({ reason: 'Missing attachment' });
  });

  it('calls onCancel when Escape is pressed', () => {
    const onCancel = jest.fn();

    render(
      <ConfirmActionDialog
        open
        title="Close?"
        onCancel={onCancel}
        onConfirm={() => undefined}
      />
    );

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});

it('focuses the reason, keeps the trigger for restoration and isolates form submission', () => {
  const onSubmit = jest.fn();
  function Review() {
    const [open, setOpen] = useState(false);
    return (
      <form onSubmit={onSubmit}>
        <button type="button" onClick={() => setOpen(true)}>Review</button>
        <ConfirmActionDialog
          open={open}
          title="Reject?"
          requireReason
          onCancel={() => setOpen(false)}
          onConfirm={() => setOpen(false)}
        />
      </form>
    );
  }
  render(<Review />);
  const trigger = screen.getByText('Review');
  trigger.focus();
  fireEvent.click(trigger);
  const reason = screen.getByRole('textbox');
  expect(reason).toHaveFocus();
  fireEvent.change(reason, { target: { value: 'Please revise' } });
  expect(reason).toHaveFocus();
  fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
  expect(trigger).toHaveFocus();
  expect(onSubmit).not.toHaveBeenCalled();
});
