import './TaskProgress.css';

// Internal presentation for a percentage. Omit value for an indeterminate native progress bar.
export function TaskProgress({ label, value }: { label: string; value?: number }) {
  const percent =
    value !== undefined && Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : undefined;
  return (
    <div className="itdo-task-progress">
      <progress aria-label={label} max={100} value={percent} />
      {percent !== undefined && <span aria-hidden="true">{Math.floor(percent)}%</span>}
    </div>
  );
}
