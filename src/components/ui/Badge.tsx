import type { CSSProperties, ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type BadgeTone = 'neutral' | 'brand' | 'positive' | 'info' | 'warning' | 'danger'

/*
 * WDS Content Badge(Solid) + FinSight 상태색.
 * 배경은 톤과 관계없이 Fill/Normal 하나, 글자색만 톤을 따른다 (Figma Badge/Tone).
 *   md = Figma Small  (12/500, 4·6, r6)
 *   lg = Figma Medium (13/500, 5·8, r8)
 */
const TONE: Record<BadgeTone, string> = {
  neutral: 'text-ink-2',
  brand: 'text-brand-ink',
  positive: 'text-positive-ink',
  info: 'text-info',
  warning: 'text-warning-ink',
  danger: 'text-danger-ink',
}

const SIZE = {
  md: 'gap-0.75 rounded-badge px-1.5 py-1 text-micro',
  lg: 'gap-1 rounded-sm px-2 py-1.25 text-caption',
} as const

interface BadgeProps {
  children: ReactNode
  tone?: BadgeTone
  size?: 'md' | 'lg'
  /** 등급색처럼 토큰 밖의 색을 직접 줄 때 */
  style?: CSSProperties
  className?: string
}

export function Badge({ children, tone = 'neutral', size = 'md', style, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap bg-fill font-medium',
        SIZE[size],
        TONE[tone],
        className,
      )}
      style={style}
    >
      {children}
    </span>
  )
}
