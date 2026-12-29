import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Card } from './Card';

it('only makes a single-action card a tab stop and activates once per key press', async () => {
  const user = userEvent.setup();
  const click = jest.fn();
  render(
    <>
      <Card>Notes</Card>
      <Card onClick={click}>Open</Card>
    </>,
  );
  const card = screen.getByRole('button', { name: 'Open' });
  await user.tab();
  expect(card).toHaveFocus();
  await user.keyboard('{Enter}[Space>]');
  expect(click).toHaveBeenCalledTimes(1);
  await user.keyboard('[/Space]');
  expect(click).toHaveBeenCalledTimes(2);
  fireEvent.keyDown(card, { key: 'Enter', repeat: true });
  fireEvent.keyDown(card, { key: 'Enter', isComposing: true });
  fireEvent.keyDown(card, { key: ' ' });
  card.blur();
  fireEvent.keyUp(card, { key: ' ' });
  expect(click).toHaveBeenCalledTimes(2);
});

it('honors the caller’s handlers, role, tab index and disabled state', () => {
  const click = jest.fn();
  const { rerender } = render(
    <Card onClick={click} tabIndex={-1} onKeyDown={(event) => event.preventDefault()}>
      Open
    </Card>,
  );
  const card = screen.getByText('Open');
  expect(card.tabIndex).toBe(-1);
  fireEvent.keyDown(card, { key: 'Enter' });
  rerender(
    <Card onClick={click} role="group">
      <input aria-label="Name" />
    </Card>,
  );
  fireEvent.keyDown(screen.getByRole('textbox'), { key: ' ' });
  fireEvent.keyDown(screen.getByRole('group'), { key: 'Enter' });
  rerender(
    <Card onClick={click} aria-disabled="true">
      Unavailable
    </Card>,
  );
  fireEvent.click(screen.getByRole('button'));
  fireEvent.keyDown(screen.getByRole('button'), { key: 'Enter' });
  expect(click).not.toHaveBeenCalled();
});
