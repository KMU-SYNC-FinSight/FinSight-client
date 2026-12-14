import { useEffect, useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router-dom'
import { usePrefersReducedMotion } from '@/hooks/useAnimatedNumber'
import { isStandalone } from '@/hooks/useStatusBarColor'
import { PATHS } from '@/routes/paths'
import { useAuthStore } from '@/store/authStore'
import { cn } from '@/lib/cn'

/** 스플래시 전체 노출 시간 (페이드 아웃 포함). */
const SPLASH_MS = 2400

/** 마지막에 화면이 사라지는 시간. 이 구간에는 다음 화면(흰 배경)으로 자연스럽게 녹아든다. */
const FADE_OUT_MS = 520

/** 로고·문구가 온전히 보이는 구간. 하단 진행 바가 이 시간에 맞춰 찬다. */
const HOLD_MS = SPLASH_MS - FADE_OUT_MS

/**
 * 앱 진입("/") 화면.
 *
 * 브랜드를 잠깐 보여준 뒤 세션 유무에 따라 로그인 또는 매장 목록으로 넘긴다.
 * 앱을 처음 열 때만 지나가는 경로이므로 화면 이동 중에는 다시 나타나지 않는다.
 *
 * 페이드 아웃이 끝나는 시점에 이동하므로, 노란 화면이 흰 화면으로 녹아든 뒤
 * 같은 흰 배경의 로그인 화면이 이어져 끊김이 보이지 않는다.
 */
export function SplashPage() {
  const navigate = useNavigate()
  const session = useAuthStore((s) => s.session)
  const reducedMotion = usePrefersReducedMotion()
  // 세션은 첫 렌더 시점 값으로 고정한다. 타이머가 끝나기 전에 값이 바뀌어도
  // 목적지가 흔들리지 않게 한다.
  const [destination] = useState(() => (session ? PATHS.stores : PATHS.login))
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    // 애니메이션을 원하지 않는 사용자는 기다리게 하지 않는다.
    if (reducedMotion) {
      navigate(destination, { replace: true })
      return
    }

    const fadeTimer = setTimeout(() => setExiting(true), HOLD_MS)
    const navTimer = setTimeout(() => navigate(destination, { replace: true }), SPLASH_MS)
    return () => {
      clearTimeout(fadeTimer)
      clearTimeout(navTimer)
    }
  }, [navigate, destination, reducedMotion])

  /*
   * 상태바(= body 배경)를 콘텐츠와 같은 속도로 함께 녹인다.
   *
   * 그냥 두면 콘텐츠는 HOLD_MS 부터 FADE_OUT_MS 동안 서서히 사라지는데,
   * body 배경은 라우터가 이동하는 SPLASH_MS 에 한 번에 바뀐다.
   * 위(상태바)와 아래(화면)가 FADE_OUT_MS 만큼 어긋나 깨져 보인다.
   */
  useEffect(() => {
    // 브라우저에서는 body 를 건드리면 안 된다 — 프레임 바깥 회색이 사라진다.
    if (!exiting || !isStandalone()) return

    const { body } = document
    const previousTransition = body.style.transition
    const next = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()

    body.style.transition = `background-color ${FADE_OUT_MS}ms ease-in`
    body.style.backgroundColor = next

    return () => {
      body.style.transition = previousTransition
    }
  }, [exiting])

  /*
   * 로고 원본이 노란 정사각형이라 화면 배경을 정확히 같은 색(--brand = 로고 실측 #FDBC03)으로 두면
   * 로고의 배경이 화면과 이어져 마크만 떠 있는 것처럼 보인다.
   * mix-blend-mode 는 쓰지 않는다 — multiply 는 노란색끼리 곱해져 주황으로 어두워진다.
   *
   * 노란색이 상태바까지 꽉 차야 하므로 배경은 화면 끝까지 칠하고, --safe-top 은 padding 으로만 더한다.
   *
   * 페이드 아웃(exiting): 노란 화면이 프레임의 흰 배경으로 녹아든다. 이동 시점이 이 애니메이션이
   * 끝나는 때라서 이어지는 로그인 화면(흰 배경)과 자연스럽게 연결된다.
   * 확대는 안쪽 콘텐츠에만 준다. 바깥을 scale 하면 노란 배경이 448px 앱 프레임 밖으로 삐져나온다.
   * 하단 진행 바도 같은 애니메이션·같은 길이로 함께 물러난다.
   *
   * 애니메이션을 줄이도록 설정한 사용자에게는 정적 화면으로 보여준다 (대기 없이 바로 넘어간다).
   */
  const recede = exiting && 'animate-[recede_var(--splash-fade)_ease-in_both]'

  return (
    <div
      className={cn(
        'relative flex min-h-dvh flex-auto flex-col items-center justify-center overflow-hidden bg-brand px-(--gutter) pt-[calc(--spacing(10)+var(--safe-top))] pb-[calc(--spacing(14)+var(--safe-bottom))] motion-reduce:animate-none',
        exiting
          ? 'animate-[fade-out_var(--splash-fade)_ease-in_both]'
          : 'animate-[fade-in_460ms_ease-out_both]',
      )}
      // 진행 바와 페이드 길이를 JS 상수 한 곳에서 관리한다.
      style={
        {
          '--splash-hold': `${HOLD_MS}ms`,
          '--splash-fade': `${FADE_OUT_MS}ms`,
        } as CSSProperties
      }
    >
      {/* 로고·워드마크·태그라인을 한 덩어리로 묶어 함께 페이드된다. */}
      <div className={cn('flex flex-col items-center gap-5 motion-reduce:animate-none', recede)}>
        <img
          className="size-28 animate-[pop-in_820ms_var(--ease-out)_both] motion-reduce:animate-none"
          src="/logo.png"
          alt=""
          width={112}
          height={112}
        />
        <p className="animate-[rise-in_700ms_var(--ease-out)_220ms_both] text-hero font-bold text-on-brand motion-reduce:animate-none">
          FinSight
        </p>
        <p className="-mt-2 animate-[rise-in_700ms_var(--ease-out)_380ms_both] text-center text-body leading-reading font-semibold text-brand-ink motion-reduce:animate-none">
          매장 데이터로
          <br />
          운영 안정성을 확인해요
        </p>
      </div>
      {/*
        하단 진행 표시 — 로고가 보이는 구간(--splash-hold)에 맞춰 채워진다.
        등장 길이는 본문 문구와 같은 700ms 다. 순서만 늦게(520ms) 올라오고 속도는 같아야
        한 화면처럼 읽힌다.
      */}
      <span
        className={cn(
          'absolute bottom-[calc(--spacing(11.5)+var(--safe-bottom))] h-0.75 w-11.5 overflow-hidden rounded-full bg-(--ink-alpha-16) motion-reduce:hidden',
          recede || 'animate-[rise-in_700ms_var(--ease-out)_520ms_both]',
        )}
        aria-hidden="true"
      >
        <span className="block size-full origin-left animate-[grow-x_var(--splash-hold)_linear_both] rounded-full bg-ink" />
      </span>
      <span className="sr-only">FinSight를 시작해요</span>
    </div>
  )
}
