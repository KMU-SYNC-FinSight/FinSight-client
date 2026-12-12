import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeftIcon } from '@/components/icons'
import { cn } from '@/lib/cn'

interface TopBarProps {
  title?: ReactNode
  /** 뒤로가기 버튼 표시 */
  back?: boolean
  /** 뒤로가기 대상. 생략하면 브라우저 히스토리 back. */
  backTo?: string
  /** 옐로우 헤더 화면에서 배경을 브랜드색으로 */
  tone?: 'default' | 'brand'
  bordered?: boolean
  actions?: ReactNode
}

export function TopBar({
  title,
  back = false,
  backTo,
  tone = 'default',
  bordered = false,
  actions,
}: TopBarProps) {
  const navigate = useNavigate()

  const goBack = () => {
    if (backTo) {
      navigate(backTo)
      return
    }
    // 새 탭에서 딥링크로 들어온 경우 history 가 없어 back 이 앱을 벗어난다.
    if (window.history.length > 1) {
      navigate(-1)
    } else {
      navigate('/stores')
    }
  }

  return (
    /*
     * 상태바 영역까지 자기 배경으로 채운다. black-translucent 라서 콘텐츠가 상태바 아래까지
     * 올라오므로, 높이에 --safe-top 을 더해야 노치 아래로 실제 56px 이 확보된다.
     * 옐로우 헤더가 있는 화면(매장 목록)에서는 바를 헤더에 녹인다.
     */
    <header
      className={cn(
        'sticky top-0 z-20 flex min-h-[calc(var(--topbar-h)+var(--safe-top))] items-center gap-1 pt-(--safe-top) pr-2 pl-3',
        tone === 'brand' ? 'bg-brand' : 'bg-surface',
        bordered && 'border-b border-line',
      )}
    >
      {back && (
        <button
          type="button"
          className="grid size-10 shrink-0 place-items-center rounded-md text-ink active:bg-(--ink-alpha-6)"
          onClick={goBack}
          aria-label="뒤로 가기"
        >
          <ChevronLeftIcon size={24} />
        </button>
      )}
      {/* 뒤로가기 버튼이 없을 때 제목이 좌측 여백에 붙도록 */}
      <h1 className={cn('min-w-0 flex-auto truncate text-section font-semibold', !back && 'pl-2')}>
        {title}
      </h1>
      {actions && <div className="flex shrink-0 items-center gap-0.5">{actions}</div>}
    </header>
  )
}
