import { expect, userEvent, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Combobox } from './Combobox';
import { ComboboxItem } from './Combobox.types';

const meta: Meta<typeof Combobox> = {
  title: 'Components/Combobox',
  component: Combobox,
  parameters: {
    docs: {
      description: {
        component:
          '実装規約: 非同期検索中は `validationState=validating` を表示し、失敗時は候補欄で errorMessage を通知します。',
      },
    },
  },
};

export default meta;

type Story = StoryObj<typeof Combobox>;

const baseItems: ComboboxItem[] = [
  {
    id: '1',
    label: 'ERP4 / Timesheet',
    description: 'Timesheet entry list',
    badge: 'Project',
  },
  {
    id: '2',
    label: 'ERP4 / Core',
    description: 'Core data module',
    badge: 'Team',
  },
  {
    id: '3',
    label: 'ITDO Portal',
    description: 'User-facing portal',
    badge: 'Service',
  },
];

export const AsyncSearch: Story = {
  render: () => {
    const [selected, setSelected] = useState('');
    const loadOptions = async (query: string) => {
      await new Promise((resolve) => setTimeout(resolve, 400));
      if (!query) return baseItems;
      return baseItems.filter((item) => item.label.toLowerCase().includes(query.toLowerCase()));
    };

    return (
      <Combobox
        label="Reference"
        placeholder="Search"
        helpText="Project name or module code"
        value={selected}
        onChange={setSelected}
        loadOptions={loadOptions}
        onSelect={(item) => setSelected(item.label)}
      />
    );
  },
};

export const ManyItems: Story = {
  render: () => {
    const items = Array.from({ length: 20 }).map((_, index) => ({
      id: `item-${index}`,
      label: `Candidate ${index + 1}`,
      description: 'Large dataset sample',
      badge: index % 2 === 0 ? 'Type A' : 'Type B',
    }));

    return <Combobox label="Candidates" placeholder="Search" items={items} />;
  },
};

export const WithSelectHandler: Story = {
  render: () => {
    const [selectedId, setSelectedId] = useState<string | null>(null);

    return (
      <div style={{ display: 'grid', gap: 'var(--space-4)' }}>
        <Combobox
          label="Search"
          placeholder="Search"
          items={baseItems}
          onSelect={(item) => setSelectedId(item.id)}
        />
        {selectedId && <span>Selected: {selectedId}</span>}
      </div>
    );
  },
};

export const ValidationWarning: Story = {
  args: {
    label: 'Reference',
    placeholder: 'Search',
    items: baseItems,
    validationState: 'warning',
    validationMessage: 'The selected module is archived',
  },
};

export const KeyboardSelection: Story = {
  args: { label: '対象', items: baseItems, required: true, requiredLabel: '必須' },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('combobox');
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(input).toHaveValue(baseItems[1].label);
    await expect(input).toHaveFocus();
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    await userEvent.keyboard('{ArrowDown}');
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    const doc = canvasElement.ownerDocument;
    const popup = await within(doc.body).findByRole('region', { name: '対象' });
    const bounds = popup.getBoundingClientRect();
    await expect(bounds.left).toBeGreaterThanOrEqual(0);
    await expect(bounds.right).toBeLessThanOrEqual(doc.documentElement.clientWidth);
  },
};

export const PointerSelection: Story = {
  args: { label: '対象', items: baseItems },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('combobox');
    await userEvent.click(input);
    const popup = within(canvasElement.ownerDocument.body);
    await userEvent.click(await popup.findByRole('option', { name: /ITDO Portal/ }));
    await expect(input).toHaveValue('ITDO Portal');
    await expect(input).toHaveFocus();
    await expect(input).toHaveAttribute('aria-expanded', 'false');
  },
};
