import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRightIcon } from '@/components/icons'
import { cn } from '@/lib/cn'

/*
 * 화면 구획 컴포넌트.
 *
 * 예전에 Card / Section 도 있었는데 각 화면이 자기 CSS 모듈로 구획을 짜면서
 * 한 번도 쓰이지 않았다. 죽은 코드라 걷어냈다. 필요해지면 그때 다시 만든다.
 */

/* 리스트 행. 연달아 놓이면 사이에 행 구분선이 생긴다. */
const ROW =
  'list-row flex min-h-16 w-full items-center gap-3 py-4 text-left text-ink [.list-row+&]:border-t [.list-row+&]:border-line-alt'
const ROW_PRESSABLE = 'active:bg-fill-alt'

interface ListRowProps {
  title: ReactNode
  description?: ReactNode
  icon?: ReactNode
  /** 우측에 표시할 값 (chevron 대신) */
  value?: ReactNode
  /** 링크 행 */
  to?: string
  onClick?: () => void
  /** 좌우 여백을 행 안쪽에 넣을지 (카드 안에서 쓸 때) */
  inset?: boolean
}

export function ListRow({
  title,
  description,
  icon,
  value,
  to,
  onClick,
  inset = false,
}: ListRowProps) {
  const content = (
    <>
      {/* WDS List Cell 의 Leading Icon — 타일 없이 아이콘만 */}
      {icon && <span className="grid shrink-0 place-items-center text-brand-ink">{icon}</span>}
      <span className="block min-w-0 flex-auto">
        <span className="block text-body-lg font-normal">{title}</span>
        {description && (
          <span className="mt-0.5 block truncate text-caption text-ink-3">{description}</span>
        )}
      </span>
      {value !== undefined ? (
        <span className="shrink-0 text-body font-semibold text-ink">{value}</span>
      ) : (
        (to || onClick) && (
          <span className="grid shrink-0 place-items-center text-ink-4">
            <ChevronRightIcon size={20} />
          </span>
        )
      )}
    </>
  )

  if (to) {
    return (
      <Link to={to} className={cn(ROW, ROW_PRESSABLE, inset && 'px-4')}>
        {content}
      </Link>
    )
  }

  if (onClick) {
    return (
      <button type="button" className={cn(ROW, ROW_PRESSABLE, inset && 'px-4')} onClick={onClick}>
        {content}
      </button>
    )
  }

  return <div className={cn(ROW, inset && 'px-4')}>{content}</div>
}
