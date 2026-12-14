import { useCallback, useEffect, useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getDashboard } from '@/api/dashboard'
import { queryKeys } from './queries'
import { POLL_INTERVAL_MS } from './useUploadPolling'

/**
 * 새 점수를 기다리는 상한. 서버는 보통 1초 안에 다시 계산한다.
 * 재계산이 실패하면 서버가 15분 뒤 재처리하므로 그때까지 붙잡고 있지 않고 안내로 넘긴다.
 */
export const SCORE_REFRESH_TIMEOUT_MS = 30_000

/** 업로드 전 점수 계산 시각을 알 수 없을 때. 이때는 기다리지 않고 캐시만 비운다. */
const UNKNOWN = Symbol('unknown')

export type ScoreRefreshPhase = 'idle' | 'waiting' | 'done' | 'timedOut'

export interface ScoreRefreshResult {
  phase: ScoreRefreshPhase
  /** done 일 때 새로 계산된 점수 */
  score: number | null
  /** 업로드를 보내기 직전에 부른다. 지금 점수 계산 시각을 기억해 둔다 */
  prepare: () => Promise<void>
  /** 데이터가 서버에 저장된 뒤 부른다. 계산 시각이 바뀔 때까지 대시보드를 다시 읽는다 */
  start: () => void
  reset: () => void
}

/**
 * 업로드 뒤 새 운영 점수가 나올 때까지 기다린다.
 *
 * 서버는 업로드가 커밋된 다음 이벤트로 점수를 **비동기** 재계산한다. 업로드가 끝나자마자
 * 대시보드를 읽으면 예전 점수가 올 수 있어서, 업로드 전 `scoreCalculatedAt` 을 기억했다가
 * 값이 달라질 때까지 2초마다 다시 읽는다. 점수 값이 같아도 계산 시각은 바뀌므로 끝없이 기다리지 않는다.
 *
 * 새 점수가 나오면 리포트·시간대별 조회도 새로 읽게 한다.
 */
export function useScoreRefresh(storeId: number): ScoreRefreshResult {
  const queryClient = useQueryClient()
  const baselineRef = useRef<string | null | typeof UNKNOWN>(UNKNOWN)
  const [phase, setPhase] = useState<ScoreRefreshPhase>('idle')
  const [score, setScore] = useState<number | null>(null)

  const waiting = phase === 'waiting'

  // 대시보드 화면과 같은 쿼리 키를 써서, 새 점수가 오면 대시보드 캐시도 함께 바뀐다.
  const dashboard = useQuery({
    queryKey: queryKeys.dashboard(storeId),
    queryFn: () => getDashboard(storeId),
    enabled: waiting,
    refetchInterval: waiting ? POLL_INTERVAL_MS : false,
    staleTime: 0,
  })

  const prepare = useCallback(async () => {
    try {
      const current = await queryClient.fetchQuery({
        queryKey: queryKeys.dashboard(storeId),
        queryFn: () => getDashboard(storeId),
        staleTime: 0,
      })
      baselineRef.current = current.scoreCalculatedAt ?? null
    } catch {
      // 지금 값을 못 읽어도 업로드는 막지 않는다. 대신 새 점수를 기다리지 않는다.
      baselineRef.current = UNKNOWN
    }
  }, [queryClient, storeId])

  const start = useCallback(() => {
    if (baselineRef.current === UNKNOWN) {
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard(storeId) })
      void queryClient.invalidateQueries({ queryKey: queryKeys.report(storeId) })
      return
    }
    setScore(null)
    setPhase('waiting')
  }, [queryClient, storeId])

  const reset = useCallback(() => {
    baselineRef.current = UNKNOWN
    setScore(null)
    setPhase('idle')
  }, [])

  // 계산 시각이 업로드 전과 달라지면 새 점수다.
  const calculatedAt = dashboard.data?.scoreCalculatedAt ?? null
  useEffect(() => {
    if (!waiting || dashboard.isFetching) return
    if (calculatedAt === null || calculatedAt === baselineRef.current) return
    setScore(dashboard.data?.operationScore ?? null)
    setPhase('done')
    void queryClient.invalidateQueries({ queryKey: queryKeys.report(storeId) })
    void queryClient.invalidateQueries({ queryKey: queryKeys.hourlyDashboard(storeId) })
  }, [waiting, dashboard.isFetching, calculatedAt, dashboard.data, queryClient, storeId])

  useEffect(() => {
    if (!waiting) return
    const timer = setTimeout(() => setPhase('timedOut'), SCORE_REFRESH_TIMEOUT_MS)
    return () => clearTimeout(timer)
  }, [waiting])

  return { phase, score, prepare, start, reset }
}
