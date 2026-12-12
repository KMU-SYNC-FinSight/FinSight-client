import type { CSSProperties } from 'react'
import { cn } from '@/lib/cn'

interface WordmarkProps {
  /** 로고 마크 한 변의 크기(px 기준 숫자, rem 으로 바꿔 쓴다). 간격·글자 크기는 여기에 비례한다. */
  size?: number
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

const rem = (px: number) => `${px / 16}rem`

export function Wordmark({ size = 28, markOnly = false, variant = 'tile' }: WordmarkProps) {
  return (
    <span
      className="inline-flex items-center gap-(--mark-gap)"
      // 비율로 나온 값은 px 단위로 반올림한 뒤 rem 으로 넘긴다 (반 픽셀 글자 크기를 피한다)
      style={
        {
          '--mark': rem(size),
          '--mark-gap': rem(Math.round(size * 0.28)),
          '--mark-radius': rem(size * 0.26),
          '--mark-text': rem(Math.round(size * 0.643)),
        } as CSSProperties
      }
    >
      <img
        className={cn(
          'block size-(--mark) shrink-0',
          variant === 'tile' && 'rounded-(--mark-radius)',
        )}
        src="/logo.png"
        alt=""
        width={size}
        height={size}
      />
      {!markOnly && (
        <span className="text-(length:--mark-text) leading-headline font-semibold tracking-(--ls-headline) text-ink">
          FinSight
        </span>
      )}
      <span className="sr-only">FinSight</span>
    </span>
  )
}
