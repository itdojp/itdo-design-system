import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Card } from './Card';

const meta: Meta<typeof Card> = {
  title: 'Components/Card',
  component: Card,
  args: {
    children: 'Card content',
    variant: 'elevated',
    padding: 'medium',
  },
};

export default meta;

type Story = StoryObj<typeof Card>;

export const Default: Story = {};

export const Outlined: Story = {
  args: {
    variant: 'outlined',
  },
};

export const Filled: Story = {
  args: {
    variant: 'filled',
  },
};

export const Clickable: Story = {
  args: {
    children: '申請の詳細を開く',
    onClick: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const card = canvas.getByRole('button', { name: '申請の詳細を開く' });
    card.focus();
    await expect(card).toHaveFocus();
    await userEvent.keyboard('{Enter} ');
    await userEvent.click(card);
    await expect(args.onClick).toHaveBeenCalledTimes(3);
  },
};
