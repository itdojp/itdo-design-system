import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { Alert, Button, Card, Checkbox } from '../../components';
import { ConfirmActionDialog, DiffViewer } from '../../patterns';
import './AiProposalReview.css';

const original = '14:00〜14:30';
const proposal = '15:00〜15:30';

function ProposalReview({ stale = false }: { stale?: boolean }) {
  const [checked, setChecked] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [decision, setDecision] = useState<'pending' | 'applied' | 'declined' | 'undone'>(
    'pending',
  );
  const applied = decision === 'applied';
  const declined = decision === 'declined';
  const canApply = checked && !stale && !applied && !declined;
  const current = stale ? '16:00〜16:30' : applied ? proposal : original;

  return (
    <article className="proposal-example" lang="ja">
      <header>
        <p className="proposal-example__id">作業予定 M-104 ／ 1月15日</p>
        <h1>定期点検の時間変更</h1>
        <p>サンプルデータを使った操作例です。予定の保存や関係者への通知は行いません。</p>
      </header>
      <Card variant="outlined">
        <div className="proposal-example__times">
          <div>
            <h2>下書きの予定</h2>
            <strong data-testid="draft">{current}</strong>
          </div>
          <div>
            <h2>AIの提案</h2>
            <strong>{proposal}</strong>
          </div>
        </div>
        <h2>提案の根拠</h2>
        <blockquote>
          「15日の点検は15時開始に変更してください。所要時間は同じです。」
          <footer>日程変更依頼 R-38・第2版</footer>
        </blockquote>
        <p>元の所要時間は30分です。15時開始なので、終了を15時30分としました。</p>
        <details>
          <summary>提案作成時の差分を表示</summary>
          <DiffViewer before={original} after={proposal} compact />
        </details>
      </Card>
      {stale ? (
        <Alert variant="warning" title="提案の作成後に作業予定が更新されました">
          最新の予定と依頼を照合し、提案を作り直してください。
        </Alert>
      ) : (
        <>
          {applied && <Alert variant="success" title="下書きに反映しました" />}
          {declined && <Alert title="提案を見送りました。予定は変更していません。" />}
          {decision === 'undone' && <Alert title="反映を取り消し、元の予定に戻しました。" />}
          {!applied && !declined && (
            <Checkbox
              label="依頼の原文と変更後の日時を確認しました"
              autoFocus={decision === 'undone'}
              checked={checked}
              onChange={(event) => setChecked(event.target.checked)}
            />
          )}
        </>
      )}
      <div className="proposal-example__actions">
        <Button
          type="button"
          disabled={stale || (!applied && !canApply)}
          variant={applied ? 'secondary' : 'primary'}
          onClick={() => {
            if (applied) {
              setDecision('undone');
              setChecked(false);
            } else if (canApply) {
              setConfirming(true);
            }
          }}
        >
          {applied ? '反映を取り消す' : '承認内容を確認'}
        </Button>
        {!stale && !applied && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setChecked(false);
              setDecision(declined ? 'pending' : 'declined');
            }}
          >
            {declined ? 'もう一度検討する' : '提案を見送る'}
          </Button>
        )}
      </div>
      <ConfirmActionDialog
        open={confirming && canApply}
        title="点検時間を変更しますか"
        description={`1月15日の作業予定 M-104 を ${original} から ${proposal} に変更します。対象は下書きのみです。`}
        confirmLabel="承認して下書きに反映"
        cancelLabel="確認に戻る"
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          if (canApply) setDecision('applied');
          setConfirming(false);
        }}
      />
    </article>
  );
}

const meta = {
  title: 'Examples/AI Proposal Review',
  component: ProposalReview,
  parameters: {
    docs: {
      description: {
        component:
          '根拠の原文、AIの推論、差分、反映先を分けて示す。確認前の自動実行と古い提案の上書きを防ぐ。実際の権限と版の照合は保存先でも行う。',
      },
    },
  },
} satisfies Meta<typeof ProposalReview>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Interactive: Story = {};

export const Review: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    const button = (name: string) => canvas.getByRole('button', { name });
    const draft = canvas.getByTestId('draft');
    await expect(button('承認内容を確認')).toBeDisabled();
    await userEvent.click(canvas.getByText('提案作成時の差分を表示'));
    await expect(canvas.getByRole('region', { name: 'Diff output' })).toHaveTextContent(proposal);
    await userEvent.click(button('提案を見送る'));
    await expect(draft).toHaveTextContent(original);
    await userEvent.click(button('もう一度検討する'));
    await userEvent.click(canvas.getByRole('checkbox'));
    await userEvent.tab();
    await expect(button('承認内容を確認')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(await page.findByRole('dialog')).toHaveTextContent(original);
    await userEvent.keyboard('{Escape}');
    await expect(draft).toHaveTextContent(original);
    await expect(button('承認内容を確認')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    const modal = within(await page.findByRole('dialog'));
    await userEvent.tab();
    await expect(modal.getByRole('button', { name: '確認に戻る' })).toHaveFocus();
    await userEvent.tab();
    await expect(modal.getByRole('button', { name: '承認して下書きに反映' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(draft).toHaveTextContent(proposal);
    await expect(button('反映を取り消す')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(draft).toHaveTextContent(original);
    await expect(canvas.getByRole('checkbox')).not.toBeChecked();
    await expect(canvas.getByRole('checkbox')).toHaveFocus();
    await expect(button('承認内容を確認')).toBeDisabled();
  },
};

export const StaleProposal: Story = {
  args: { stale: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('alert')).toHaveTextContent('作業予定が更新されました');
    await expect(canvas.getByRole('button', { name: '承認内容を確認' })).toBeDisabled();
    await expect(canvas.getByTestId('draft')).toHaveTextContent('16:00〜16:30');
  },
};
