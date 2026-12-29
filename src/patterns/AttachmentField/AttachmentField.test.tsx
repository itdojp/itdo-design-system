import userEvent from '@testing-library/user-event';
import { fireEvent, render, screen } from '@testing-library/react';
import type { AttachmentRecord } from '../../types';
import { AttachmentField } from './AttachmentField';

const attachments: AttachmentRecord[] = [
  {
    id: 'img',
    name: 'image.png',
    size: 1000,
    mimeType: 'image/png',
    kind: 'image',
    status: 'uploaded',
    previewUrl: 'data:image/png;base64,iVBORw0KGgo=',
  },
  {
    id: 'pdf',
    name: 'doc.pdf',
    size: 2000,
    mimeType: 'application/pdf',
    kind: 'pdf',
    status: 'uploaded',
    previewUrl: 'data:application/pdf;base64,JVBERi0=',
  },
  {
    id: 'err',
    name: 'error.zip',
    size: 3000,
    mimeType: 'application/zip',
    kind: 'file',
    status: 'failed',
    errorMessage: 'Upload failed.',
  },
];

describe('AttachmentField', () => {
  it('renders attachments and status labels', () => {
    render(<AttachmentField attachments={attachments} />);

    expect(screen.getByText('image.png')).toBeInTheDocument();
    expect(screen.getByText('doc.pdf')).toBeInTheDocument();
    expect(screen.getByText('Upload failed.')).toBeInTheDocument();
    expect(screen.getByText('Failed')).toBeInTheDocument();
  });

  it('triggers retry and remove callbacks', () => {
    const onRetryAttachment = jest.fn();
    const onRemoveAttachment = jest.fn();

    render(
      <AttachmentField
        attachments={attachments}
        onRetryAttachment={onRetryAttachment}
        onRemoveAttachment={onRemoveAttachment}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetryAttachment).toHaveBeenCalledWith('err');

    fireEvent.click(screen.getAllByRole('button', { name: 'Remove' })[0]);
    expect(onRemoveAttachment).toHaveBeenCalledWith('img');
  });

  it('switches preview target when preview is requested', () => {
    const onSelectPreview = jest.fn();

    render(
      <AttachmentField
        attachments={attachments}
        selectedPreviewId="img"
        onSelectPreview={onSelectPreview}
      />
    );

    const previewButtons = screen.getAllByRole('button', { name: 'Preview' });
    fireEvent.click(previewButtons[1]);

    expect(onSelectPreview).toHaveBeenCalledWith('pdf');
  });

  it('adds selected files and resets file input value', () => {
    const onAddFiles = jest.fn();
    const file = new File(['hello'], 'evidence.txt', { type: 'text/plain' });

    render(<AttachmentField attachments={attachments} onAddFiles={onAddFiles} />);

    const fileInput = document.querySelector('.itdo-attachment-field__input') as HTMLInputElement;
    fireEvent.change(fileInput, { target: { files: [file] } });
    fireEvent.change(fileInput, { target: { files: [file] } });

    expect(onAddFiles).toHaveBeenNthCalledWith(1, [file]);
    expect(onAddFiles).toHaveBeenNthCalledWith(2, [file]);
    expect(fileInput.value).toBe('');
  });

  it('renders max file size warning and supports label override', () => {
    render(
      <AttachmentField
        attachments={attachments}
        maxFileSizeBytes={1000}
        labels={{
          maxSizeWarning: (fileName) => `${fileName} is too large.`,
        }}
      />
    );

    expect(screen.getByText('doc.pdf is too large.')).toBeInTheDocument();
  });

  it('clamps uploading progress display to 0-100', () => {
    const uploading: AttachmentRecord[] = [
      {
        id: 'u1',
        name: 'u1.csv',
        size: 2000,
        mimeType: 'text/csv',
        kind: 'file',
        status: 'uploading',
        progress: 140,
      },
    ];

    render(<AttachmentField attachments={uploading} onAddFiles={jest.fn()} />);

    const bar = screen.getByRole('progressbar', { name: /u1.csv/ });
    expect(bar).toHaveAttribute('max', '100');
    expect(bar).toHaveAttribute('value', '100');
    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  it('supports generic file preview without previewUrl', () => {
    const genericUploaded: AttachmentRecord[] = [
      {
        id: 'generic',
        name: 'archive.zip',
        size: 4096,
        mimeType: 'application/zip',
        kind: 'file',
        status: 'uploaded',
      },
    ];

    render(
      <AttachmentField
        attachments={genericUploaded}
        selectedPreviewId="generic"
        onSelectPreview={jest.fn()}
      />
    );

    expect(screen.getAllByText('archive.zip')).toHaveLength(2);
    expect(screen.getByText('application/zip')).toBeInTheDocument();
    expect(screen.queryByText('Preview is available after upload is completed.')).not.toBeInTheDocument();
  });

  it('disables action buttons when callbacks are not provided', () => {
    render(<AttachmentField attachments={attachments} onAddFiles={jest.fn()} />);

    expect(screen.getByRole('button', { name: 'Retry' })).toBeDisabled();
    expect(screen.getAllByRole('button', { name: 'Remove' })[0]).toBeDisabled();
    expect(screen.getAllByRole('button', { name: 'Preview' })[0]).toBeDisabled();
  });
});

it('skips the invisible chooser, describes retry and restores focus after retry and removal', async () => {
  const user = userEvent.setup();
  const submit = jest.fn((event) => event.preventDefault());
  const retry = jest.fn();
  const view = (items: AttachmentRecord[]) => (
    <form onSubmit={submit}>
      <AttachmentField
        attachments={items}
        onAddFiles={jest.fn()}
        onRetryAttachment={retry}
        onRemoveAttachment={jest.fn()}
      />
    </form>
  );
  const { rerender } = render(view([attachments[2]]));
  await user.tab();
  expect(screen.getByRole('button', { name: 'Add files' })).toHaveFocus();
  await user.tab();
  const action = screen.getByRole('button', { name: 'Retry' });
  expect(action).toHaveFocus();
  expect(action).toHaveAccessibleDescription('error.zip Upload failed.');
  await user.keyboard('{Enter}');
  expect(retry).toHaveBeenCalledWith('err');
  rerender(view([{ ...attachments[2], status: 'virus_scanning' }]));
  expect(screen.getByRole('listitem')).toHaveFocus();
  expect(screen.queryByRole('button', { name: 'Preview' })).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Remove' }));
  rerender(view([]));
  expect(screen.getByRole('heading', { name: 'Attachments' })).toHaveFocus();
  expect(submit).not.toHaveBeenCalled();
});

it('allows independent retries, blocks duplicates and re-enables a failed attempt', async () => {
  const user = userEvent.setup();
  let reject!: (error: Error) => void;
  const retry = jest.fn((id: string) => id === 'err'
    ? new Promise<void>((_, fail) => { reject = fail; })
    : Promise.resolve());
  const other = { ...attachments[2], id: 'two', name: 'other.zip' };
  render(<AttachmentField attachments={[attachments[2], other]} onRetryAttachment={retry}
    labels={{ retryFailed: '通信を確認して再試行してください' }} />);
  const [first, second] = screen.getAllByRole('button', { name: 'Retry' });
  await user.dblClick(first);
  expect(first).toHaveAttribute('aria-busy', 'true');
  await user.click(second);
  expect(retry.mock.calls).toEqual([['err'], ['two']]);
  reject(new Error('internal detail'));
  expect(await screen.findByText('通信を確認して再試行してください')).toBeInTheDocument();
  expect(screen.queryByText('internal detail')).toBeNull();
  expect(first).not.toHaveAttribute('aria-disabled');
  await user.click(first);
  expect(retry).toHaveBeenCalledTimes(3);
});

it('does not announce an invented percent or allow preview before scanning completes', () => {
  const view = (status: AttachmentRecord['status'], progress?: number) => (
    <AttachmentField attachments={[{ ...attachments[0], status, progress }]} onSelectPreview={jest.fn()} />
  );
  const { rerender } = render(view('uploading'));
  expect(screen.getByRole('progressbar')).not.toHaveAttribute('value');
  expect(screen.queryByText('0%')).toBeNull();
  rerender(view('uploading', -10));
  expect(screen.getByRole('progressbar')).toHaveAttribute('value', '0');
  rerender(view('uploading', 100));
  expect(screen.queryByRole('img')).toBeNull();
  rerender(view('virus_scanning', 100));
  expect(screen.queryByRole('progressbar')).toBeNull();
  expect(screen.queryByRole('img')).toBeNull();
  rerender(view('uploaded'));
  expect(screen.getByRole('img')).toBeInTheDocument();
});
