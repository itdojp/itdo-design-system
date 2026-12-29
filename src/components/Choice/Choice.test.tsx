import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Checkbox, Radio } from './Choice';

describe('Choice controls', () => {
  it('preserves an explicit id, ref, external description and native validity', async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLInputElement>();
    const onChange = jest.fn();
    render(
      <>
        <p id="extra">変更できます</p>
        <Checkbox
          id="agree"
          ref={ref}
          label="確認済み"
          required
          requiredLabel="必須"
          hint="内容を確認"
          error="選択してください"
          aria-describedby="extra"
          onChange={onChange}
        />
      </>,
    );
    const control = screen.getByRole('checkbox', { name: '確認済み 必須' });
    expect(ref.current).toBe(control);
    expect(control).toHaveAttribute('id', 'agree');
    expect(control).toBeRequired();
    expect(control).toHaveAttribute('aria-invalid', 'true');
    expect(control).toHaveAccessibleDescription('選択してください 内容を確認 変更できます');
    await user.click(screen.getByText('確認済み'));
    expect(control).toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(1);
    await user.keyboard(' ');
    expect(control).not.toBeChecked();
  });

  it('supports native radio groups, disabled choices and form submission', async () => {
    const user = userEvent.setup();
    render(
      <form aria-label="設定">
        <fieldset>
          <legend>周期</legend>
          <Radio name="period" value="daily" label="毎日" defaultChecked />
          <Radio name="period" value="weekly" label="毎週" />
          <Radio name="period" value="monthly" label="毎月" disabled />
        </fieldset>
      </form>,
    );
    const [daily, weekly, monthly] = screen.getAllByRole('radio');
    expect(daily.id).not.toBe(weekly.id);
    await user.click(screen.getByText('毎週'));
    await user.click(monthly);
    expect(weekly).toBeChecked();
    expect(daily).not.toBeChecked();
    expect(monthly).not.toBeChecked();
    const form = screen.getByRole('form') as HTMLFormElement;
    expect(new FormData(form).getAll('period')).toEqual(['weekly']);
  });
});
