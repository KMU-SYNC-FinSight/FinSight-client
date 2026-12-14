import { useId, useRef, type ReactNode } from 'react'
import { formatFileSize } from '@/lib/format'
import { cn } from '@/lib/cn'

interface FilePickFieldProps {
  /** input accept 속성 (예: "video/*", ".csv,text/csv") */
  accept: string
  icon: ReactNode
  /** 파일이 선택되지 않았을 때의 안내 문구 */
  placeholder: string
  hint: string
  file: File | null
  onSelect: (file: File | null) => void
  disabled?: boolean
}

/**
 * 파일 선택 필드.
 * 기본 <input type="file"> 은 모양을 맞추기 어려워 숨기고 버튼으로 트리거한다.
 */
export function FilePickField({
  accept,
  icon,
  placeholder,
  hint,
  file,
  onSelect,
  disabled = false,
}: FilePickFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const inputId = useId()

  return (
    <>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={accept}
        className="sr-only"
        disabled={disabled}
        onChange={(e) => onSelect(e.target.files?.[0] ?? null)}
      />
      <button
        type="button"
        className={cn(
          'flex w-full items-center gap-3 rounded-md border p-4 text-left transition-[border-color,background-color] duration-(--dur-fast) ease-out active:bg-fill-alt disabled:opacity-60',
          file
            ? 'border-solid border-line bg-fill-alt'
            : 'border-dashed border-line-strong bg-surface',
        )}
        disabled={disabled}
        // 같은 파일을 다시 고르면 change 가 안 뜨므로 value 를 비운 뒤 연다.
        onClick={() => {
          if (inputRef.current) inputRef.current.value = ''
          inputRef.current?.click()
        }}
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-md bg-brand-wash text-brand-ink">
          {icon}
        </span>
        <span className="block min-w-0 flex-auto">
          <span className="block truncate text-body-sm font-semibold text-ink">
            {file ? file.name : placeholder}
          </span>
          <span className="mt-0.5 block text-caption text-ink-2">
            {file ? formatFileSize(file.size) : hint}
          </span>
        </span>
        {file && <span className="shrink-0 text-caption font-semibold text-ink-2">바꾸기</span>}
      </button>
    </>
  )
}

/** 파일 전송 진행률 바. 서버가 Content-Length 를 못 주면 표시되지 않는다. */
export function UploadProgress({ percent }: { percent: number }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between text-caption font-semibold text-ink-2">
        <span>올리는 중</span>
        <span className="num">{percent}%</span>
      </div>
      <div
        className="h-1 overflow-hidden rounded-full bg-track"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-ink transition-[width] duration-160 ease-linear"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
