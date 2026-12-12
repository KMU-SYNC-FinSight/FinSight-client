import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface PageBodyProps {
  children: ReactNode
  /** 좌우 기본 여백 적용 (섹션을 직접 쓰는 화면은 false) */
  gutter?: boolean
  /** 하단 고정 CTA 가 있는 화면 */
  hasFooter?: boolean
  /**
   * 위 여백을 없앤다.
   * 자체 헤더(매장 목록의 옐로우 영역처럼)를 가진 화면에서만 쓴다.
   */
  flush?: boolean
}

export function PageBody({
  children,
  gutter = false,
  hasFooter = false,
  flush = false,
}: PageBodyProps) {
  return (
    /*
     * TopBar 바로 아래에서 시작하면 헤더에 붙어 보이므로 --page-top 만큼 띄운다.
     * 자체 헤더(옐로우 영역 등)를 가진 화면은 위 여백을 직접 관리한다.
     * 하단에 고정 CTA 가 있는 화면은 본문 아래 여백을 줄인다 (푸터가 대신 채운다).
     */
    <div
      className={cn(
        'flex min-w-0 flex-auto flex-col',
        flush ? 'pt-0' : 'pt-(--page-top)',
        hasFooter ? 'pb-4' : 'pb-8',
        gutter && 'px-(--gutter)',
      )}
    >
      {children}
    </div>
  )
}

/** 화면 하단에 붙는 액션 영역. */
export function PageFooter({
  children,
  withTabBar = false,
}: {
  children: ReactNode
  withTabBar?: boolean
}) {
  return (
    // WDS Action Area — 위아래 20, 구분선 없이 흰 면
    <div
      className={cn(
        'sticky bottom-0 z-15 flex flex-col gap-2 bg-surface px-(--gutter) pt-5',
        withTabBar ? 'pb-5' : 'pb-[calc(--spacing(5)+var(--safe-bottom))]',
      )}
    >
      {children}
    </div>
  )
}

/** 큰 굵은 한글 헤드라인 + 회색 서브텍스트. */
export function Headline({ title, description }: { title: string; description?: string }) {
  return (
    <div className="pt-1 pb-8">
      <h2 className="text-display font-bold whitespace-pre-line text-ink">{title}</h2>
      {description && <p className="mt-3 text-body text-ink-2">{description}</p>}
    </div>
  )
}
