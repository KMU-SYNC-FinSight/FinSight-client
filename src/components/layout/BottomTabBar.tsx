import { NavLink } from 'react-router-dom'
import { ChartIcon, StoreIcon, UserIcon } from '@/components/icons'
import { PATHS } from '@/routes/paths'
import { cn } from '@/lib/cn'

const TABS = [
  { to: PATHS.stores, label: '내 매장', Icon: StoreIcon },
  { to: PATHS.dashboard, label: '대시보드', Icon: ChartIcon },
  { to: PATHS.my, label: '내 정보', Icon: UserIcon },
] as const

export function BottomTabBar() {
  return (
    /*
     * 홈 인디케이터 영역 확보. 단 인셋(iPhone 34px)을 그대로 두면 아이콘 아래에
     * 빈 흰 띠가 남아 탭바가 필요 이상으로 두꺼워 보인다. 8px 을 되돌려 아이콘을 아래쪽에 붙인다.
     */
    <nav
      className="sticky bottom-0 z-30 grid grid-cols-3 border-t border-line bg-surface pb-[max(0px,var(--safe-bottom)-var(--spacing)*2)]"
      aria-label="주요 메뉴"
    >
      {TABS.map(({ to, label, Icon }) => (
        <NavLink
          key={to}
          to={to}
          // 아이콘·라벨 묶음을 가운데가 아니라 바 아래쪽에 붙인다. relative 는 인디케이터의 기준 상자.
          className="relative flex min-h-(--tabbar-h) flex-col items-center justify-end text-ink-4 transition-colors duration-(--dur-fast) ease-out aria-[current=page]:text-ink"
          // /stores 탭은 하위 경로(/stores/1, /stores/new)에서도 활성으로 보이게 한다.
          // 단 /stores/:id/dashboard 는 대시보드 탭이 맡으므로 end 판정을 직접 한다.
          end={false}
        >
          {({ isActive }) => (
            <span className="flex w-full flex-col items-center gap-1 pb-2">
              {/* 활성 탭: 아이콘을 진하게 + 상단에 브랜드색 인디케이터 */}
              {isActive && <span className="absolute top-0 h-1 w-6 rounded-b-full bg-brand" />}
              <Icon size={24} strokeWidth={isActive ? 2 : 1.8} />
              <span className={cn('text-micro', isActive ? 'font-semibold' : 'font-medium')}>
                {label}
              </span>
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
