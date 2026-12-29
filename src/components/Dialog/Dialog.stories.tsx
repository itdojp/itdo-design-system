import { expect, userEvent, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '../Button';
import { Input } from '../Input';
import { Textarea } from '../Textarea';
import { Dialog } from './Dialog';

const meta: Meta<typeof Dialog> = {
  title: 'Components/Dialog',
  component: Dialog,
  parameters: {
    docs: {
      description: {
        component:
          '運用規約: Dialog は優先度の高い意思決定のみで使用し、destructive 操作は `ConfirmActionDialog` に集約します。',
      },
    },
  },
};

export default meta;

type Story = StoryObj<typeof Dialog>;

export const ConfirmDialog: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <>
        <Button size="small" onClick={() => setOpen(true)}>
          Open dialog
        </Button>
        <Dialog
          open={open}
          onClose={() => setOpen(false)}
          title="Delete item"
          description="This action cannot be undone."
          size="small"
          confirmAction={<Button onClick={() => setOpen(false)}>Delete</Button>}
          cancelAction={
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          }
        >
          Are you sure you want to delete this item?
        </Dialog>
      </>
    );
  },
};

export const FormDialog: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <>
        <Button size="small" onClick={() => setOpen(true)}>
          Open dialog
        </Button>
        <Dialog
          open={open}
          onClose={() => setOpen(false)}
          title="Update record"
          description="Review details before saving."
          confirmAction={<Button onClick={() => setOpen(false)}>Save</Button>}
          cancelAction={
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          }
        >
          <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
            <Input label="Title" placeholder="Title" />
            <Textarea label="Notes" placeholder="Details" rows={4} />
          </div>
        </Dialog>
      </>
    );
  },
};

export const LongContent: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    const paragraphs = Array.from({ length: 10 }).map((_, index) => (
      <p key={index}>
        Long content sample {index + 1}. This dialog uses internal scrolling to keep the header
        and footer visible.
      </p>
    ));

    return (
      <>
        <Button size="small" onClick={() => setOpen(true)}>
          Open dialog
        </Button>
        <Dialog
          open={open}
          onClose={() => setOpen(false)}
          title="Terms"
          description="Review the content before continuing."
          size="large"
          scrollBehavior="dialog"
          confirmAction={<Button onClick={() => setOpen(false)}>Accept</Button>}
          cancelAction={
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          }
        >
          <div style={{ display: 'grid', gap: 'var(--space-6)' }}>{paragraphs}</div>
        </Dialog>
      </>
    );
  },
};

export const NestedKeyboard: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    const [nested, setNested] = useState(false);
    const [text, setText] = useState('');
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>申請を編集</button>
        <Dialog
          open={open}
          title="申請の編集"
          onClose={() => setOpen(false)}
          confirmAction={<Button type="button" onClick={() => setNested(true)}>内容を確認</Button>}
        >
          <Input label="申請名" value={text} onChange={(event) => setText(event.target.value)} />
          <Dialog open={nested} title="申請名の確認" onClose={() => setNested(false)}>
            {text}
          </Dialog>
        </Dialog>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    const trigger = within(canvasElement).getByRole('button', { name: '申請を編集' });
    await userEvent.click(trigger);
    const dialog = within(await page.findByRole('dialog', { name: '申請の編集' }));
    const input = dialog.getByRole('textbox', { name: '申請名' });
    await userEvent.type(input, '申請ABC');
    await expect(input).toHaveValue('申請ABC');
    await userEvent.tab();
    const next = dialog.getByRole('button', { name: '内容を確認' });
    await expect(next).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(await page.findByRole('dialog', { name: '申請名の確認' })).toHaveTextContent('申請ABC');
    await userEvent.keyboard('{Escape}');
    await expect(next).toHaveFocus();
    await userEvent.tab();
    await expect(dialog.getByRole('button', { name: 'Close dialog' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect(trigger).toHaveFocus();
  },
};
