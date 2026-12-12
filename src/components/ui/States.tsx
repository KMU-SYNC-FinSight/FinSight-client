import type { ReactNode } from 'react'
import { AlertIcon } from '@/components/icons'
import { Button } from './Button'
import { cn } from '@/lib/cn'

/* 로딩 / 비어 있음 / 오류 상태 */
const CENTER =
  'flex flex-auto flex-col items-center justify-center gap-4 px-(--gutter) py-12 text-center'
const ICON_WRAP = 'grid size-14 place-items-center rounded-full'
const TEXTS = 'flex max-w-(--text-max) flex-col gap-1'
const TITLE = 'text-body-lg font-semibold'
const DESC = 'max-w-(--text-max) text-caption text-ink-2'

/** 화면 전체를 채우는 로딩 표시. */
export function LoadingState({ label = '불러오고 있어요' }: { label?: string }) {
  return (
    <div className={CENTER} role="status" aria-live="polite">
      <span
        className="size-8 animate-spin rounded-full border-3 border-fill border-t-ink"
        aria-hidden="true"
      />
      <span className={DESC}>{label}</span>
    </div>
  )
}

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className={CENTER}>
      {icon && <span className={cn(ICON_WRAP, 'bg-fill text-ink-2')}>{icon}</span>}
      <div className={TEXTS}>
        <p className={TITLE}>{title}</p>
        {description && <p className={DESC}>{description}</p>}
      </div>
      {action && <div className="flex">{action}</div>}
    </div>
  )
}

interface ErrorStateProps {
  title?: string
  message: string
  onRetry?: () => void
}

export function ErrorState({ title = '불러오지 못했어요', message, onRetry }: ErrorStateProps) {
  return (
    <div className={CENTER} role="alert">
      <span className={cn(ICON_WRAP, 'bg-danger-bg text-danger-ink')}>
        <AlertIcon size={32} />
      </span>
      <div className={TEXTS}>
        <p className={TITLE}>{title}</p>
        <p className={DESC}>{message}</p>
      </div>
      {onRetry && (
        <div className="flex">
          <Button variant="secondary" size="md" inline onClick={onRetry}>
            다시 불러오기
          </Button>
        </div>
      )}
    </div>
  )
}
