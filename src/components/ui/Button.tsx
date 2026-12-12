import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'

/*
 * WDS Button.
 *   size lg = WDS Large  (48, r12, 16/600)
 *   size md = WDS Medium (40, r10, 15/600)
 *   size sm = WDS Small  (32, r8,  13/600)
 *
 * variant
 *   primary   = Solid/Primary, 채움을 Label/Normal(차콜)로 덮음
 *   brand     = Solid/Primary, 채움 Brand/Normal + 글자 Label/Normal (흰 글씨는 1.7:1)
 *   secondary = Outlined/Assistive
 *   tonal     = Solid/Assistive (회색 채움)
 *   ghost     = Text 버튼
 */
type Variant = 'primary' | 'brand' | 'secondary' | 'tonal' | 'ghost'
type Size = 'lg' | 'md' | 'sm'

const BASE =
  'relative inline-flex items-center justify-center gap-1.5 overflow-hidden whitespace-nowrap ' +
  'transition-[background-color,opacity] duration-(--dur-fast) ease-out ' +
  // WDS Interaction 레이어 — 눌림은 글자색을 옅게 덮는다
  'after:pointer-events-none after:absolute after:inset-0 after:bg-current after:opacity-0 ' +
  'after:transition-opacity after:duration-(--dur-fast) enabled:active:after:opacity-12 ' +
  // WDS Disable=True
  'disabled:bg-sunken disabled:text-ink-5 disabled:shadow-none'

const SIZE: Record<Size, string> = {
  lg: 'min-h-12 rounded-md px-7 py-3 text-body-lg',
  md: 'min-h-10 rounded-btn px-5 py-2.25 text-body',
  sm: 'min-h-8 rounded-sm px-3.5 py-1.75 text-caption',
}

const VARIANT: Record<Variant, string> = {
  primary: 'bg-ink font-semibold text-on-ink',
  brand: 'bg-brand font-semibold text-on-brand',
  secondary:
    'bg-surface font-medium text-ink inset-ring inset-ring-line disabled:bg-transparent disabled:inset-ring-line-alt',
  tonal: 'bg-fill font-medium text-ink-2',
  ghost:
    'w-auto! min-h-0! bg-transparent px-0! py-1! font-semibold text-ink disabled:bg-transparent ' +
    'after:inset-x-[-0.4375rem] after:top-1/2 after:bottom-auto after:h-8 after:-translate-y-1/2 after:rounded-badge',
}

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  variant?: Variant
  size?: Size
  /** 로딩 중에는 라벨을 유지하고 스피너만 덧붙인다 (레이아웃 점프 방지) */
  loading?: boolean
  /** 폭을 내용에 맞춤 */
  inline?: boolean
  children: ReactNode
}

export function Button({
  variant = 'primary',
  size = 'lg',
  loading = false,
  inline = false,
  disabled,
  children,
  type = 'button',
  className,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(BASE, SIZE[size], VARIANT[variant], inline ? 'w-auto' : 'w-full', className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && (
        <span
          className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  )
}
