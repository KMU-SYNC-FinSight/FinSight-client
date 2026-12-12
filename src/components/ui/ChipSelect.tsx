interface ChipOption<T extends string> {
  value: T
  label: string
}

interface ChipSelectProps<T extends string> {
  label: string
  options: readonly ChipOption<T>[]
  value: T | null
  onChange: (value: T) => void
  error?: string | null
}

/* WDS Chip (Outlined, Size Large). 선택(Active)은 Brand 채움 + 다크 글자. */
const CHIP =
  'min-h-10 rounded-btn bg-surface px-3.5 text-body font-medium text-ink-2 inset-ring inset-ring-line ' +
  'transition-[background-color,color,box-shadow] duration-(--dur-fast) ease-out ' +
  'aria-pressed:bg-brand aria-pressed:font-semibold aria-pressed:text-on-brand aria-pressed:inset-ring-0 ' +
  'not-aria-pressed:active:bg-fill'

/**
 * 단일 선택 칩.
 * 항목이 5개 이하라 <select> 보다 한눈에 보이고 터치도 쉽다.
 */
export function ChipSelect<T extends string>({
  label,
  options,
  value,
  onChange,
  error,
}: ChipSelectProps<T>) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-caption font-semibold text-ink-2" id={`${label}-chip-label`}>
        {label}
      </span>
      <div className="flex flex-wrap gap-2" role="group" aria-labelledby={`${label}-chip-label`}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            className={CHIP}
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
      <span className="text-micro text-danger-ink empty:hidden">{error}</span>
    </div>
  )
}
