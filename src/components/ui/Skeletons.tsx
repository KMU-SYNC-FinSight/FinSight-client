import { cn } from '@/lib/cn'

/*
 * 내용 모양에 맞춘 로딩 표시.
 *
 * 스피너 하나만 돌리면 화면이 비어 보이고 로딩이 끝나는 순간 레이아웃이 튄다.
 * 들어올 자리를 미리 잡아두면 체감 대기 시간이 짧아지고 점프도 없다.
 *
 * 여러 개가 동시에 깜빡이면 산만하다. 2·3번째 막대는 순서대로 살짝 밀어준다.
 */
const PULSE = 'animate-shimmer bg-fill nth-2:[animation-delay:90ms] nth-3:[animation-delay:180ms]'

/**
 * 회색 막대 하나. 크기는 Tailwind 클래스로 준다 (예: `h-4 w-1/3`).
 * 기본 크기를 두지 않는다 — 같은 속성의 클래스가 두 개 붙으면 어느 쪽이 이길지 CSS 순서에 달려
 * 넘긴 값이 무시될 수 있다. 높이와 폭은 항상 호출부가 정한다.
 */
export function Bar({ className }: { className: string }) {
  return <span className={cn('block rounded-sm', PULSE, className)} />
}

/*
 * 게이지 자리. 실제 게이지가 220° 반원이라 위쪽만 둥근 모양으로 흉내낸다.
 * 정확한 도형까지 갈 필요는 없고 자리와 비율만 맞으면 된다.
 */
function GaugeShape({ compact = false }: { compact?: boolean }) {
  return (
    <span
      className={cn(
        'block aspect-[240/158] w-full rounded-lg',
        compact ? 'max-w-54' : 'max-w-75',
        PULSE,
      )}
    />
  )
}

/**
 * 매장 슬라이드 로딩.
 * 실제 카드(태그+이름 → 메타 → 점수 → 버튼 2개)와 같은 골격을 그린다.
 */
export function StoreListSkeleton() {
  return (
    <div className="flex flex-col gap-3 px-(--gutter)" aria-hidden="true">
      <Bar className="h-4.25 w-[34%]" />
      <div className="flex flex-col gap-2 rounded-lg border border-line p-5">
        <div className="flex items-center gap-3">
          <Bar className="h-5.5 w-11" />
          <Bar className="h-4.5 w-[46%]" />
        </div>
        <Bar className="h-3.25 w-[72%]" />
        <Bar className="mt-3 h-9 w-32" />
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Bar className="h-12 w-full" />
          <Bar className="h-12 w-full" />
        </div>
      </div>
    </div>
  )
}

/**
 * 대시보드 로딩.
 * 게이지 → 설명 카드 → 지표 카드 순서로 실제 화면과 같은 자리를 잡는다.
 */
export function DashboardSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="flex flex-col items-center gap-3 px-(--gutter) pt-4 pb-8">
        <Bar className="h-4.5 w-2/5" />
        <GaugeShape />
        <Bar className="h-6 w-[28%]" />
        <Bar className="h-3.25 w-3/5" />
      </div>

      <div className="flex flex-col gap-3 border-t border-line bg-fill px-(--gutter) py-6">
        <Bar className="h-4.25 w-[34%]" />
        <div className="rounded-lg bg-surface p-5">
          <Bar className="h-3.75 w-[30%]" />
          <div className="mt-4 grid grid-cols-2 gap-4">
            <Bar className="h-5 w-[70%]" />
            <Bar className="h-5 w-3/5" />
            <Bar className="h-5 w-[65%]" />
            <Bar className="h-5 w-[55%]" />
          </div>
        </div>
        <div className="rounded-lg bg-surface p-5">
          <Bar className="h-3.75 w-[24%]" />
          <div className="mt-4 grid grid-cols-2 gap-4">
            <Bar className="h-5 w-4/5" />
            <Bar className="h-5 w-1/2" />
          </div>
        </div>
      </div>
    </div>
  )
}

/** 리포트 로딩. */
export function ReportSkeleton() {
  return (
    <div className="px-(--gutter)" aria-hidden="true">
      <div className="flex flex-col items-center pt-4 pb-8">
        <GaugeShape compact />
      </div>
      <Bar className="h-45 w-full" />
      <Bar className="mt-6 h-4.25 w-[32%]" />
      <Bar className="mt-3 h-18 w-full" />
    </div>
  )
}
