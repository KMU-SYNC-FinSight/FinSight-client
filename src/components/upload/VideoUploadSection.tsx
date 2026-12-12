import { useEffect, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toApiError } from '@/api/client'
import { uploadVideo } from '@/api/uploads'
import { AlertIcon, VideoIcon } from '@/components/icons'
import { Button } from '@/components/ui/Button'
import { queryKeys } from '@/hooks/queries'
import { useScoreRefresh } from '@/hooks/useScoreRefresh'
import { useUploadPolling } from '@/hooks/useUploadPolling'
import { toApiDateTime, toRecordedAtValue } from '@/lib/datetime'
import { validateRecordedAt } from '@/lib/validation'
import { FilePickField, UploadProgress } from './FilePickField'
import { RecordedAtField } from './RecordedAtField'
import { ScoreRefreshNote } from './ScoreRefreshNote'
import { UploadStepper } from './UploadStepper'
import { VideoPreview } from './VideoPreview'
import styles from './UploadPanel.module.css'

/** 영상 파일 상한. 서버 제한을 모르지만 브라우저에서 미리 막아 헛된 전송을 줄인다. */
const MAX_VIDEO_BYTES = 500 * 1024 * 1024

export function VideoUploadSection({ storeId }: { storeId: number }) {
  const queryClient = useQueryClient()
  const [file, setFile] = useState<File | null>(null)
  const [recordedAt, setRecordedAt] = useState('')
  const [recordedAtTouched, setRecordedAtTouched] = useState(false)
  const [percent, setPercent] = useState(0)
  const [uploadId, setUploadId] = useState<number | null>(null)
  const [sizeError, setSizeError] = useState<string | null>(null)

  const polling = useUploadPolling(uploadId)
  const scoreRefresh = useScoreRefresh(storeId)
  const { start: startScoreRefresh } = scoreRefresh

  const mutation = useMutation({
    mutationFn: async (input: { file: File; recordedAt: string }) => {
      // 올리기 전 점수 계산 시각을 기억해 두어야 새 점수가 나왔는지 알 수 있다.
      await scoreRefresh.prepare()
      return uploadVideo(storeId, input.file, toApiDateTime(input.recordedAt), setPercent)
    },
    onSuccess: (res) => {
      setUploadId(res.uploadId)
    },
  })

  // 분석이 끝나면 방문 지표는 저장돼 있고, 점수는 서버가 뒤이어 다시 계산한다.
  useEffect(() => {
    if (!polling.isCompleted) return
    void queryClient.invalidateQueries({ queryKey: queryKeys.hourlyDashboard(storeId) })
    startScoreRefresh()
  }, [polling.isCompleted, queryClient, storeId, startScoreRefresh])

  const handleSelect = (selected: File | null) => {
    setSizeError(null)
    if (selected && selected.size > MAX_VIDEO_BYTES) {
      setSizeError('500MB까지 올릴 수 있어요. 영상을 짧게 나눠서 올려 주세요.')
      setFile(null)
      return
    }
    setFile(selected)
    // 파일 수정 시각을 촬영 일시 기본값으로 채운다. 대개 촬영 시각과 같고,
    // 아니면 사용자가 고쳐야 하므로 직접 고른 값은 덮어쓰지 않는다.
    if (selected && !recordedAtTouched) {
      setRecordedAt(toRecordedAtValue(new Date(selected.lastModified)))
    }
  }

  const reset = () => {
    setFile(null)
    setRecordedAt('')
    setRecordedAtTouched(false)
    setPercent(0)
    setUploadId(null)
    mutation.reset()
    scoreRefresh.reset()
  }

  const uploadError = mutation.isError ? toApiError(mutation.error).message : null
  const isTransferring = mutation.isPending
  const hasStarted = uploadId !== null

  // 서버가 recordedAt 을 필수로 요구하므로 값이 맞을 때만 전송한다.
  const recordedAtError = validateRecordedAt(recordedAt)
  const canSubmit = Boolean(file) && recordedAtError === null
  // 아직 아무것도 안 한 빈 칸에 빨간 테두리를 씌우지 않는다. 단 파일에서 채운 값이
  // 틀렸을 때는(예: 기기 시계가 앞선 파일) 손대지 않아도 이유를 보여줘야 한다.
  const showRecordedAtError = recordedAtTouched || (Boolean(file) && recordedAt !== '')

  return (
    <div className={styles.panel}>
      {!hasStarted && (
        <>
          <FilePickField
            accept="video/*"
            icon={<VideoIcon size={20} strokeWidth={1.8} />}
            placeholder="영상 파일 선택"
            hint="mp4, mov · 500MB까지"
            file={file}
            onSelect={handleSelect}
            disabled={isTransferring}
          />

          {/* 고른 영상을 보내기 전에 확인한다. 전송 중에도 남겨 무엇을 올리는지 보이게 한다. */}
          {file && <VideoPreview file={file} />}

          {/* recordedAt 은 필수 쿼리 파라미터다. 파일에서 채운 기본값도 틀릴 수 있어 확인시킨다. */}
          <RecordedAtField
            value={recordedAt}
            disabled={isTransferring}
            error={showRecordedAtError ? recordedAtError : null}
            onChange={(next) => {
              setRecordedAtTouched(true)
              setRecordedAt(next)
            }}
          />

          {isTransferring && percent > 0 && <UploadProgress percent={percent} />}

          {(sizeError || uploadError) && (
            <p className={styles.error} role="alert">
              <span className={styles.errorIcon}>
                <AlertIcon size={16} strokeWidth={2} />
              </span>
              {sizeError ?? uploadError}
            </p>
          )}

          <Button
            size="md"
            disabled={!canSubmit}
            loading={isTransferring}
            onClick={() => {
              if (file && canSubmit) mutation.mutate({ file, recordedAt })
            }}
          >
            영상 올리고 분석하기
          </Button>
        </>
      )}

      {hasStarted && (
        <>
          <div className={styles.statusCard}>
            <div className={styles.statusHead}>
              <span className={styles.statusFile}>
                {polling.data?.originalFileName ?? file?.name ?? '올린 영상'}
              </span>
            </div>
            <UploadStepper
              status={polling.status}
              isFailed={polling.isFailed}
              isTimedOut={polling.isTimedOut}
              errorMessage={polling.errorMessage}
              stalledMessage="분석이 늦어지고 있어요. 잠시 후에도 그대로면 mp4 영상으로 다시 올려 주세요."
            />
          </div>

          <ScoreRefreshNote phase={scoreRefresh.phase} score={scoreRefresh.score} />

          {(polling.isCompleted || polling.isFailed || polling.isTimedOut) && (
            <Button variant="secondary" size="md" onClick={reset}>
              다른 영상 올리기
            </Button>
          )}

          <p className={styles.caption}>
            새로고침하면 진행 표시는 사라지지만, 분석은 계속돼요
          </p>
        </>
      )}
    </div>
  )
}
