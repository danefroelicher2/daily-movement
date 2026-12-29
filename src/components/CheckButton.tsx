interface Props {
  checked: boolean
  label: string
  disabled?: boolean
  onChange: (checked: boolean) => void
}

export function CheckButton({ checked, label, disabled, onChange }: Props) {
  return (
    <button
      type="button"
      className="check"
      role="checkbox"
      aria-checked={checked}
      aria-label={`${label} done`}
      disabled={disabled}
      onClick={() => onChange(!checked)}
    >
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="14" />
        <path d="M9.5 16.5l4.5 4.5 9-10" />
      </svg>
    </button>
  )
}
