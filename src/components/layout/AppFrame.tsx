import type { ReactNode } from 'react'

/**
 * 모든 화면을 감싸는 세로형 앱 컨테이너.
 * 데스크톱에서는 가운데 448px 로 고정되고 바깥은 회색 배경이 된다.
 */
export function AppFrame({ children }: { children: ReactNode }) {
  return (
    /*
     * 폰에서는 화면을 꽉 채우고, 넓은 화면(frame: 480px 이상)에서만 가운데 세로형 앱으로 묶는다.
     * max-width 를 무조건 걸면 뷰포트가 449~479px 인 기기에서 좌우에 몇 px 짜리 회색 띠만 남는다.
     *
     * 안전 영역(상태바) 여백은 여기서 주지 않는다. 프레임이 흰색으로 먼저 칠하면
     * 노란 스플래시 위에 흰 띠가 남는다. 각 화면의 최상단 요소가 --safe-top 만큼 자기 배경으로 채운다.
     */
    <div className="relative flex min-h-dvh w-full flex-col bg-surface frame:mx-auto frame:max-w-(--frame-max) frame:shadow-frame">
      <div className="flex min-w-0 flex-auto flex-col">{children}</div>
    </div>
  )
}
