import { AlertIcon, CheckIcon, RefreshIcon } from '@/components/icons'
import type { ScoreRefreshPhase } from '@/hooks/useScoreRefresh'
import { formatScore } from '@/lib/format'
import styles from './UploadPanel.module.css'

/**
 * 업로드 뒤 새 점수 계산 상태를 한 줄로 보여준다.
 * 업로드 단계(UploadStepper)와 따로 둔다 — 점수 계산은 업로드 처리 상태에 없는 서버 내부 단계다.
 */
export function ScoreRefreshNote({ phase, score }: { phase: ScoreRefreshPhase; score: number | null }) {
  if (phase === 'idle') return null

  if (phase === 'waiting') {
    return (
      <p className={styles.scoreNote} role="status">
        <span className={styles.scoreNoteIcon} data-spin="true">
          <RefreshIcon size={16} strokeWidth={2} />
        </span>
        새 점수를 계산하고 있어요
      </p>
    )
  }

  if (phase === 'timedOut') {
    return (
      <p className={styles.scoreNote} data-tone="warning" role="status">
        <span className={styles.scoreNoteIcon}>
          <AlertIcon size={16} strokeWidth={2} />
        </span>
        점수 계산이 늦어지고 있어요. 잠시 뒤 대시보드에서 확인해 주세요.
      </p>
    )
  }

  return (
    <p className={styles.scoreNote} data-tone="positive" role="status">
      <span className={styles.scoreNoteIcon}>
        <CheckIcon size={16} strokeWidth={2} />
      </span>
      {score !== null ? `새 점수는 ${formatScore(score)}점이에요` : '점수를 새로 계산했어요'}
    </p>
  )
}
