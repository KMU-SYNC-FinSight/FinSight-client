import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * 화면이 바뀔 때 본문만 부드럽게 올라오게 한다.
 *
 * pathname 을 key 로 줘서 경로가 바뀌면 새 요소로 마운트되고 진입 애니메이션이 다시 돈다.
 * 하단 탭바는 이 래퍼 바깥에 있어 전환 중에도 고정된 채로 남는다.
 */
export function ScreenTransition({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  return (
    // 나가는 화면까지 애니메이션하려면 두 화면을 동시에 마운트해야 해서 진입만 건다.
    <div
      key={pathname}
      className="flex min-w-0 flex-auto animate-screen-in flex-col motion-reduce:animate-none"
    >
      {children}
    </div>
  )
}
