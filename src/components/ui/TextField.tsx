import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { AlertFilledIcon } from '@/components/icons'
import { cn } from '@/lib/cn'

/* WDS Textinput/Textfield — 흰 면 + Line/Normal/Neutral 테두리 + Xsmall 그림자, r12, 48 */
const INPUT =
  'min-h-12 w-full rounded-md border border-line bg-surface px-4 py-3 text-input font-normal text-ink shadow-card ' +
  'transition-colors duration-(--dur-fast) ease-out placeholder:text-ink-5 focus:border-ink focus:outline-none ' +
  'disabled:bg-sunken disabled:text-ink-4 disabled:shadow-none ' +
  // 날짜 입력의 브라우저 기본 달력 아이콘은 감추고 WDS 아이콘을 보인다 (탭하면 여전히 피커가 열린다)
  '[&[type=date]]:min-w-0 [&[type=date]]:appearance-none [&[type=date]]:text-left ' +
  '[&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 ' +
  '[&::-webkit-calendar-picker-indicator]:size-auto [&::-webkit-calendar-picker-indicator]:cursor-pointer ' +
  '[&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-date-and-time-value]:text-left'

const SMALL_TEXT = 'text-micro'

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'children'> {
  label: string
  /** 검증 실패 메시지. 있으면 테두리가 빨갛게 되고 aria-invalid 가 붙는다. */
  error?: string | null
  /** 에러가 없을 때 보여줄 안내 문구 */
  hint?: ReactNode
  /** 입력 길이 카운터를 보여줄 최대 글자 수 */
  counterMax?: number
  suffix?: ReactNode
  /** 입력 앞 장식 아이콘 (WDS Select 의 Leading Content) */
  leading?: ReactNode
  /** 입력 뒤 장식 아이콘 (WDS Select 의 Chevron Down). 클릭은 입력으로 통과한다. */
  trailing?: ReactNode
}

export function TextField({
  label,
  error,
  hint,
  counterMax,
  suffix,
  leading,
  trailing,
  id: idProp,
  value,
  ...rest
}: TextFieldProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const describedById = `${id}-desc`
  const length = typeof value === 'string' ? value.length : 0

  return (
    <div className="flex flex-col gap-2">
      <label className="text-body-sm font-semibold text-ink-2" htmlFor={id}>
        {label}
      </label>
      <div className="relative flex items-center">
        {leading && (
          <span
            className="pointer-events-none absolute left-4 grid place-items-center text-ink-2"
            aria-hidden="true"
          >
            {leading}
          </span>
        )}
        <input
          id={id}
          className={cn(
            INPUT,
            leading && 'pl-12',
            // 우측 액션(비밀번호 보기 등)·아이콘이 있을 때 텍스트가 겹치지 않도록
            suffix ? 'pr-18' : (error || trailing) && 'pr-11',
            // WDS 오류: Status/Negative 28% 테두리 + 우측 경고 아이콘
            error && 'border-negative/28 focus:border-negative',
          )}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? describedById : undefined}
          value={value}
          {...rest}
        />
        {suffix}
        {trailing && !error && (
          <span
            className="pointer-events-none absolute right-4 grid place-items-center text-ink-4"
            aria-hidden="true"
          >
            {trailing}
          </span>
        )}
        {error && !suffix && (
          <span
            className="pointer-events-none absolute right-4 grid place-items-center text-negative"
            aria-hidden="true"
          >
            <AlertFilledIcon size={24} />
          </span>
        )}
      </div>
      <div className="flex items-start justify-between gap-3 empty:hidden">
        {(error || hint) && (
          <span
            id={describedById}
            className={cn(SMALL_TEXT, error ? 'text-danger-ink' : 'text-ink-2')}
          >
            {error || hint}
          </span>
        )}
        {counterMax !== undefined && (
          <span className={cn(SMALL_TEXT, 'shrink-0 text-ink-2')}>
            {length}/{counterMax}
          </span>
        )}
      </div>
    </div>
  )
}

/** 비밀번호 입력에 붙이는 "보기 / 숨기기" 토글. */
export function usePasswordToggle() {
  const [visible, setVisible] = useState(false)

  const toggle = (
    <button
      type="button"
      className="absolute right-2 grid h-8 place-items-center rounded-badge px-2 text-body-sm font-semibold text-ink-2 active:bg-fill"
      onClick={() => setVisible((v) => !v)}
      aria-label={visible ? '비밀번호 숨기기' : '비밀번호 보기'}
    >
      {visible ? '숨기기' : '보기'}
    </button>
  )

  return { type: visible ? ('text' as const) : ('password' as const), toggle }
}
