import { fireEvent, render, screen } from '@testing-library/react';
import { AsyncStatePanel } from './AsyncStatePanel';

describe('AsyncStatePanel', () => {
  it('renders loading state', () => {
    render(<AsyncStatePanel state="loading" loadingText="Loading list..." />);
    expect(screen.getByText('Loading list...')).toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'Loading list...' })).toBeInTheDocument();
  });

  it('renders empty state', () => {
    render(
      <AsyncStatePanel
        state="empty"
        empty={{
          title: 'No entries',
          description: 'Try another filter',
        }}
      />
    );
    expect(screen.getByText('No entries')).toBeInTheDocument();
    expect(screen.getByText('Try another filter')).toBeInTheDocument();
  });

  it('renders error state and executes recovery callbacks', () => {
    const onRetry = jest.fn();
    const onSecondary = jest.fn();
    const onContact = jest.fn();
    render(
      <AsyncStatePanel
        state="error"
        error={{
          title: 'Load failed',
          detail: 'Request timeout',
          retryAction: {
            label: 'Retry now',
            tone: 'primary',
            onClick: onRetry,
          },
          secondaryAction: {
            label: 'Adjust filter',
            onClick: onSecondary,
          },
          contactAction: {
            label: 'Contact support',
            tone: 'ghost',
            onClick: onContact,
          },
        }}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Retry now' }));
    fireEvent.click(screen.getByRole('button', { name: 'Adjust filter' }));
    fireEvent.click(screen.getByRole('button', { name: 'Contact support' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(onSecondary).toHaveBeenCalledTimes(1);
    expect(onContact).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('renders children in ready state', () => {
    render(
      <AsyncStatePanel state="ready">
        <div>Loaded content</div>
      </AsyncStatePanel>
    );
    expect(screen.getByText('Loaded content')).toBeInTheDocument();
  });

  it('keeps backward compatibility with onRetry/retryLabel', () => {
    const onRetry = jest.fn();
    render(
      <AsyncStatePanel
        state="error"
        error={{
          onRetry,
          retryLabel: 'Retry legacy',
        }}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Retry legacy' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

it('distinguishes a known percentage, an unknown duration and completion', () => {
  const panel = (progress?: number) => (
    <AsyncStatePanel state="loading" loadingText="Import" progress={progress} />
  );
  const { rerender } = render(panel(0));
  expect(screen.getByRole('progressbar', { name: 'Import' })).toHaveAttribute('value', '0');
  expect(screen.queryByRole('status')).toBeNull();
  rerender(panel(99.8));
  expect(screen.getByText('99%')).toBeInTheDocument();
  rerender(panel(NaN));
  expect(screen.getByRole('progressbar')).not.toHaveAttribute('value');
  rerender(panel());
  expect(screen.getByRole('status', { name: 'Import' })).toBeInTheDocument();
  rerender(<AsyncStatePanel state="ready" progress={100}>Done</AsyncStatePanel>);
  expect(screen.queryByRole('progressbar')).toBeNull();
  expect(screen.getByText('Done')).toBeInTheDocument();
});
