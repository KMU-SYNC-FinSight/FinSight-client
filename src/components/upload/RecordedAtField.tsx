import { useId } from 'react'
import { CalendarIcon, ChevronDownIcon, ClockIcon } from '@/components/icons'
import { datePartOf, hourPartOf, joinRecordedAt, maxHourOf, toDateValue } from '@/lib/datetime'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/cn'

interface RecordedAtFieldProps {
  /** `YYYY-MM-DDTHH:00` 또는 아직 고르지 않았으면 빈 문자열 */
  value: string
  onChange: (value: string) => void
  error?: string | null
  disabled?: boolean
}

/*
 * 촬영 일시 (날짜 + 시). WDS Select 두 칸.
 * 흰 면 + Line/Normal/Neutral 테두리 + Xsmall 그림자, r12, 높이 48.
 * 포커스는 TextField 와 같은 언어 — 테두리가 Label/Normal 로 진해진다.
 * relative 는 투명 input 을 덮기 위한 기준 상자.
 */
const SELECT =
  'relative flex min-h-12 min-w-0 items-center gap-2 rounded-md border border-line bg-surface p-3 shadow-card transition-colors duration-(--dur-fast) ease-out focus-within:border-ink'

const VALUE = 'min-w-0 flex-auto truncate px-1 text-body-lg'

/*
 * 칸을 덮는 native input / select.
 * 값 표시는 우리가 그리므로 위젯 자체는 숨기고 탭 영역으로만 쓴다.
 * 글자 크기를 16px 로 두는 이유는 iOS 확대 방지 (text-input).
 */
const NATIVE =
  'absolute inset-0 size-full cursor-pointer appearance-none border-0 bg-transparent p-0 text-input opacity-0 disabled:cursor-not-allowed'

/**
 * 영상 촬영 일시 입력. 서버의 `recordedAt` (필수) 을 만든다.
 *
 * **1시간 단위로만 받는다.** 분까지 물으면 사장님이 모르는 값을 억지로 채우게 되고,
 * 분석도 시간대 단위로 쓰므로 정확도에 보탬이 없다.
 * 그래서 datetime-local 한 칸이 아니라 날짜 + 시(0~23) 두 칸으로 나눴다 —
 * datetime-local 은 `step` 을 줘도 브라우저마다 분 칸을 그대로 보여준다.
 *
 * 모양은 WDS Select 두 칸(달력 · 시계 아이콘)을 나란히 둔다 (Figma `Upload/Recorded At Field`).
 * 각 칸 위에 투명한 native input/select 를 덮어 어디를 눌러도 OS 기본 피커가 열리게 했다.
 * 값 표시는 우리가 그리므로 native 위젯의 글자는 보이지 않는다.
 */
export function RecordedAtField({
  value,
  onChange,
  error,
  disabled = false,
}: RecordedAtFieldProps) {
  const dateId = useId()
  const hourId = useId()

  const now = new Date()
  const today = toDateValue(now)
  const date = datePartOf(value)
  const hour = hourPartOf(value)
  const maxHour = maxHourOf(date || today, now)

  const handleDate = (next: string) => {
    if (!next) {
      onChange('')
      return
    }
    // 오늘로 옮기면 아직 오지 않은 시각이 남을 수 있어 지금 시각으로 잘라 준다.
    const limit = maxHourOf(next, now)
    onChange(joinRecordedAt(next, Math.min(hour ?? limit, limit)))
  }

  const handleHour = (next: string) => {
    if (!next) return
    onChange(joinRecordedAt(date || today, Number(next)))
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-caption font-semibold text-ink-2">촬영 날짜와 시간</p>

      <div className={cn('grid grid-cols-2 gap-2', disabled && 'opacity-60')}>
        <div className={cn(SELECT, error && 'border-negative/28')}>
          <span className="grid shrink-0 place-items-center text-ink-2" aria-hidden="true">
            <CalendarIcon size={20} />
          </span>
          <span className={cn(VALUE, date ? 'text-ink' : 'text-ink-5')} aria-hidden="true">
            {date ? formatDate(date) : '날짜 선택'}
          </span>
          <span className="grid shrink-0 place-items-center p-1 text-ink-4" aria-hidden="true">
            <ChevronDownIcon size={16} />
          </span>
          <label className="sr-only" htmlFor={dateId}>
            촬영 날짜
          </label>
          <input
            id={dateId}
            className={NATIVE}
            type="date"
            value={date}
            max={today}
            disabled={disabled}
            onChange={(e) => handleDate(e.target.value)}
            // 데스크톱 Chrome 은 달력 아이콘을 눌러야 열린다. 칸 어디를 눌러도 열리게 한다.
            onClick={(e) => {
              try {
                e.currentTarget.showPicker?.()
              } catch {
                /* 지원하지 않는 브라우저는 직접 입력으로 넘어간다 */
              }
            }}
          />
        </div>

        <div className={cn(SELECT, error && 'border-negative/28')}>
          <span className="grid shrink-0 place-items-center text-ink-2" aria-hidden="true">
            <ClockIcon size={20} />
          </span>
          <span className={cn(VALUE, hour === null ? 'text-ink-5' : 'text-ink')} aria-hidden="true">
            {hour === null ? '시간 선택' : `${hour}시`}
          </span>
          <span className="grid shrink-0 place-items-center p-1 text-ink-4" aria-hidden="true">
            <ChevronDownIcon size={16} />
          </span>
          <label className="sr-only" htmlFor={hourId}>
            촬영 시각
          </label>
          <select
            id={hourId}
            className={NATIVE}
            value={hour === null ? '' : String(hour)}
            disabled={disabled}
            onChange={(e) => handleHour(e.target.value)}
          >
            <option value="" disabled>
              시간 선택
            </option>
            {Array.from({ length: maxHour + 1 }, (_, h) => (
              <option key={h} value={h}>
                {h}시
              </option>
            ))}
          </select>
        </div>
      </div>

      {error ? (
        <p className="flex items-center gap-1 text-micro text-danger-ink" role="alert">
          {error}
        </p>
      ) : (
        <p className="text-micro text-ink-2">
          파일 정보로 미리 채웠어요. 실제로 찍은 시간과 다르면 고쳐 주세요.
        </p>
      )}
    </div>
  )
}
