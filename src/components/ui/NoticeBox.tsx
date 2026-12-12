import type { ReactNode } from 'react'
import { AlertIcon, InfoIcon } from '@/components/icons'
import { cn } from '@/lib/cn'

export type NoticeTone = 'brand' | 'neutral' | 'danger' | 'warning'

interface NoticeBoxProps {
  tone?: NoticeTone
  children: ReactNode
  /** 오류처럼 바로 읽혀야 하는 내용이면 alert */
  role?: 'alert' | 'note'
  className?: string
}

/*
 * Feedback/Notice Box — 안내·오류 박스.
 * brand = 리포트 고지, neutral = 이용 안내·가이드 고지, danger = 서버 오류, warning = 미리보기 불가 경고.
 * 텍스트는 WDS Label 2/Medium.
 */
const TONE: Record<NoticeTone, string> = {
  brand: 'bg-brand-wash text-brand-ink',
  neutral: 'bg-fill-alt text-ink-2',
  danger: 'bg-danger-bg text-danger-ink',
  warning: 'bg-warning-bg text-warning-ink',
}

/** Figma `Feedback/Notice Box`. 오류·경고는 느낌표, 안내는 i 아이콘. */
export function NoticeBox({ tone = 'neutral', children, role, className }: NoticeBoxProps) {
  const Icon = tone === 'danger' || tone === 'warning' ? AlertIcon : InfoIcon
  return (
    <div
      className={cn(
        'flex items-start gap-2 rounded-md px-4 py-3 text-caption font-medium',
        TONE[tone],
        className,
      )}
      role={role ?? (tone === 'danger' ? 'alert' : undefined)}
    >
      <span className="grid shrink-0 place-items-center pt-px">
        <Icon size={20} />
      </span>
      <div className="min-w-0 flex-auto">{children}</div>
    </div>
  )
}
