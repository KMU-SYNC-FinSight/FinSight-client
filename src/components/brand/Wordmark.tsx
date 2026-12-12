import { cn } from '@/lib/cn'

interface WordmarkProps {
  /** 마크만 보여줄지 */
  markOnly?: boolean
  /**
   * 로고 원본은 배경이 노란색 정사각형이다.
   *  - 'tile': 흰 배경 위. 모서리를 굴려 앱 아이콘 같은 타일로 보인다.
   *  - 'bare': 옐로우 헤더 위. 로고 배경(#FDBC03)이 헤더(--brand)와 같은 값이라
   *            경계 없이 이어지고 마크만 떠 보인다. 블렌드 모드는 쓰지 않는다
   *            (multiply 는 노란색끼리 곱해져 주황으로 어두워진다).
   */
  variant?: 'tile' | 'bare'
}

/** 로고 마크(28) + "FinSight" 글자(18). 크기는 한 가지만 쓴다. */
export function Wordmark({ markOnly = false, variant = 'tile' }: WordmarkProps) {
  return (
    <span className="inline-flex items-center gap-2">
      <img
        className={cn('block size-7 shrink-0', variant === 'tile' && 'rounded-sm')}
        src="/logo.png"
        alt=""
        width={28}
        height={28}
      />
      {!markOnly && <span className="text-headline font-semibold text-ink">FinSight</span>}
      <span className="sr-only">FinSight</span>
    </span>
  )
}
