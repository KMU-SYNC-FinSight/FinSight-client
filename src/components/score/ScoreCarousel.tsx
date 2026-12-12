import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { CarouselSlide } from '@/lib/slides'
import { cn } from '@/lib/cn'

/**
 * 리포트의 summary + evidence[] 를 한 장씩 넘겨보는 슬라이드.
 *
 * 라이브러리를 쓰지 않고 CSS scroll-snap 으로 구현했다.
 * 터치 스와이프가 브라우저 네이티브라 관성·바운스가 자연스럽고 번들도 늘지 않는다.
 * 도트 동기화는 IntersectionObserver 로 실제 보이는 카드를 관찰한다.
 */
export function ScoreCarousel({ slides }: { slides: CarouselSlide[] }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const track = trackRef.current
    if (!track) return

    const cards = Array.from(track.querySelectorAll<HTMLElement>('[data-slide]'))
    if (cards.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const index = Number((entry.target as HTMLElement).dataset.slide)
          if (!Number.isNaN(index)) setActive(index)
        }
      },
      // 좌우 peek 때문에 두 장이 동시에 걸치므로, 60% 이상 보일 때만 활성으로 본다.
      { root: track, threshold: 0.6 },
    )

    cards.forEach((card) => observer.observe(card))
    return () => observer.disconnect()
  }, [slides.length])

  const scrollTo = useCallback((index: number) => {
    const track = trackRef.current
    if (!track) return
    const card = track.querySelector<HTMLElement>(`[data-slide="${index}"]`)
    if (!card) return
    track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: 'smooth' })
  }, [])

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      scrollTo(Math.min(slides.length - 1, active + 1))
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      scrollTo(Math.max(0, active - 1))
    }
  }

  if (slides.length === 0) return null

  return (
    <div className="flex flex-col gap-3">
      {/*
       * 가로 스크롤 + 스냅. 한 장이 화면 폭을 꽉 채우고, 넘기는 동안에만 다음 카드가 따라 들어온다.
       *
       * flex-basis 의 백분율은 flex 컨테이너의 content box 기준이다. 트랙에 padding-inline: G 가
       * 있으므로 content box 는 이미 (W - 2G) 이고 카드 폭은 그냥 100% 여야 한다.
       * 스냅된 카드가 [G, W-G] 를 차지하고 다음 카드의 왼쪽 끝이 G + (W-2G) + gap(G) = W 에 온다.
       * gap 을 G 보다 줄이면 옆 카드가 삐져나온다.
       */}
      <div
        ref={trackRef}
        className="no-scrollbar flex snap-x snap-mandatory scroll-px-(--gutter) gap-(--gutter) overflow-x-auto scroll-smooth px-(--gutter)"
        // 키보드로도 넘길 수 있게 스크롤 영역에 포커스를 준다.
        tabIndex={0}
        role="group"
        aria-label="점수 설명 슬라이드"
        onKeyDown={handleKeyDown}
      >
        {slides.map((slide, index) => (
          <article
            key={`${slide.kind}-${index}`}
            className="shrink-0 grow-0 basis-full snap-start rounded-lg border border-line bg-surface p-5"
            data-slide={index}
            aria-roledescription="슬라이드"
            aria-label={`${index + 1} / ${slides.length} ${slide.label}`}
          >
            {/* 첫 카드(종합 의견)는 브랜드색으로 강조 */}
            <p
              className={cn(
                'flex items-center gap-2 text-micro font-semibold',
                slide.kind === 'summary' ? 'text-brand-ink' : 'text-ink-2',
              )}
            >
              <span
                className={cn(
                  'grid size-5 place-items-center rounded-full text-micro font-semibold tabular-nums',
                  slide.kind === 'summary' ? 'bg-brand text-on-brand' : 'bg-fill text-ink-2',
                )}
              >
                {slide.kind === 'summary' ? '!' : slide.index}
              </span>
              {slide.label}
            </p>
            {/* 카드마다 글 길이가 달라도 높이가 튀지 않게 세 줄을 확보한다 */}
            <p className="mt-3 min-h-[calc(3em*var(--lh-body2))] text-body text-ink">
              {slide.text}
            </p>
          </article>
        ))}
      </div>

      {slides.length > 1 && (
        <div className="flex items-center justify-center gap-2">
          {slides.map((slide, index) => (
            <button
              key={`dot-${slide.kind}-${index}`}
              type="button"
              // 도트 자체 터치 영역은 넉넉하게
              className="grid h-6 w-5 place-items-center"
              onClick={() => scrollTo(index)}
              aria-label={`${index + 1}번째 슬라이드로 이동`}
            >
              {/* Indicator/Dot: 비활성 8, 활성 20×8 */}
              <span
                className={cn(
                  'h-2 rounded-full transition-[width,background-color] duration-180 ease-out',
                  index === active ? 'w-5 bg-ink' : 'w-2 bg-line-strong',
                )}
                aria-current={index === active}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
