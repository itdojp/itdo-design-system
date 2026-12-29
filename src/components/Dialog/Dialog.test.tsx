import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { Button } from '../Button';
import { Dialog } from './Dialog';

const DialogHarness = () => {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        Open
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Dialog title"
        description="Dialog description"
        portal={false}
        confirmAction={<Button>Confirm</Button>}
        cancelAction={
          <Button variant="secondary" onClick={() => setOpen(false)}>
            Cancel
          </Button>
        }
      >
        Body
      </Dialog>
    </div>
  );
};

describe('Dialog', () => {
  it('returns focus to trigger after close', () => {
    render(<DialogHarness />);

    const openButton = screen.getByRole('button', { name: 'Open' });
    openButton.focus();
    fireEvent.click(openButton);

    const closeButton = screen.getByRole('button', { name: 'Close dialog' });
    expect(closeButton).toHaveFocus();

    fireEvent.click(closeButton);
    expect(openButton).toHaveFocus();
  });

  it('closes on Escape when enabled', () => {
    const onClose = jest.fn();
    render(
      <Dialog open onClose={onClose} title="Close check" portal={false}>
        Body
      </Dialog>
    );

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

it('preserves focus across prop updates, respects IME and uses the latest close handler', () => {
  const first = jest.fn();
  const last = jest.fn();
  const view = (onClose: () => void, closeOnEsc: boolean) => (
    <Dialog open title="Edit" onClose={onClose} closeOnEsc={closeOnEsc}>
      <input aria-label="Name" />
    </Dialog>
  );
  const { rerender } = render(view(first, true));
  const input = screen.getByRole('textbox');
  input.focus();
  rerender(view(last, false));
  fireEvent.keyDown(input, { key: 'Escape' });
  rerender(view(last, true));
  expect(input).toHaveFocus();
  fireEvent.keyDown(input, { key: 'Escape', isComposing: true });
  fireEvent.keyDown(input, { key: 'Escape', keyCode: 229 });
  fireEvent.keyDown(input, { key: 'Escape', repeat: true });
  expect(last).not.toHaveBeenCalled();
  fireEvent.keyDown(input, { key: 'Escape' });
  expect(last).toHaveBeenCalledTimes(1);
  expect(first).not.toHaveBeenCalled();
});

it('wraps in both directions without hidden, unchecked or excluded controls', () => {
  render(
    <Dialog open onClose={jest.fn()} title="Review" scrollBehavior="body" showCloseButton={false}>
      <div hidden><button>Hidden</button></div>
      <input type="hidden" />
      <fieldset disabled><input /></fieldset>
      <button>First</button>
      <input type="radio" name="answer" aria-label="Selected" defaultChecked />
      <input type="radio" name="answer" aria-label="Other" />
      <button tabIndex={-1}>Excluded</button>
      <div style={{ display: 'none' }}><button>Hidden</button></div>
    </Dialog>,
  );
  const first = screen.getByRole('button', { name: 'First' });
  const last = screen.getByRole('radio', { name: 'Selected' });
  expect(first).toHaveFocus();
  fireEvent.keyDown(first, { key: 'Tab', shiftKey: true });
  expect(last).toHaveFocus();
  fireEvent.keyDown(last, { key: 'Tab' });
  expect(first).toHaveFocus();
});

it('only closes the top dialog and returns focus through both triggers', () => {
  function Nested() {
    const [outer, setOuter] = useState(false);
    const [inner, setInner] = useState(false);
    return (
      <>
        <button onClick={() => setOuter(true)}>Start</button>
        <Dialog open={outer} title="Outer" onClose={() => setOuter(false)} scrollBehavior="body">
          <button onClick={() => setInner(true)}>Next</button>
          <Dialog open={inner} title="Inner" onClose={() => setInner(false)} scrollBehavior="body">
            Detail
          </Dialog>
        </Dialog>
      </>
    );
  }
  render(<Nested />);
  const start = screen.getByText('Start');
  start.focus();
  fireEvent.click(start);
  const next = screen.getByText('Next');
  next.focus();
  fireEvent.click(next);
  expect(screen.getAllByRole('dialog')).toHaveLength(2);
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(next).toHaveFocus();
  expect(document.body.style.overflow).toBe('hidden');
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(start).toHaveFocus();
  expect(document.body.style.overflow).toBe('');
});
