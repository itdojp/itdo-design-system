import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Checkbox, Radio } from './Choice';

const meta = {
  title: 'Components/Choice',
  component: Checkbox,
  parameters: {
    docs: {
      description: {
        component:
          'Do: 独立した選択は Checkbox、排他的な選択は同じ name の Radio と fieldset・legend を使用。Do not: 同意欄を事前選択したり、色だけでエラーを伝えたりしない。',
      },
    },
  },
} satisfies Meta<typeof Checkbox>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Consent: Story = {
  args: {
    label: '添付書類を確認しました',
    required: true,
    requiredLabel: '必須',
    hint: '送信前に書類の宛先と日付を確認してください。',
  },
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole('checkbox');
    await expect(box).toBeRequired();
    box.focus();
    await userEvent.keyboard(' ');
    await expect(box).toBeChecked();
  },
};

export const Correction: Story = {
  args: {
    label: '変更内容を確認しました',
    required: true,
    requiredLabel: '必須',
    error: '変更内容を確認してから、チェックを入れてください。',
  },
};

export const Frequency = {
  render: () => (
    <fieldset>
      <legend>集計の頻度</legend>
      <Radio name="frequency" label="毎日" value="daily" defaultChecked />
      <Radio name="frequency" label="毎週" value="weekly" />
    </fieldset>
  ),
  play: async ({ canvasElement }) => {
    const [daily, weekly] = within(canvasElement).getAllByRole('radio');
    daily.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(weekly).toBeChecked();
    await expect(daily).not.toBeChecked();
  },
} satisfies StoryObj;
