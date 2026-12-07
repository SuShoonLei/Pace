type ProgressBarProps = {
  value: number
  label: string
}

export function ProgressBar({ value, label }: ProgressBarProps) {
  const clamped = Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0

  return (
    <div
      className="h-bar overflow-hidden rounded-full bg-line"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
    >
      {/* TODO(animation): fill width when the value changes */}
      <div className="h-full bg-accent" style={{ width: `${clamped}%` }} />
    </div>
  )
}
