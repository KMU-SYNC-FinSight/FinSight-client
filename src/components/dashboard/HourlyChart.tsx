import { useState } from 'react'
import type { HourlyDashboardResponse, HourlyMetrics } from '@/api/types'
import { formatCurrency, formatDate, formatNumber } from '@/lib/format'
import styles from './HourlyChart.module.css'

type MetricKey = 'sales' | 'visitors' | 'perVisitor'

interface MetricDef {
  key: MetricKey
  label: string
  pick: (h: HourlyMetrics) => number | null
  format: (v: number) => string
  emptyNotice: string
}

const METRICS: readonly MetricDef[] = [
  {
    key: 'sales',
    label: '매출',
    pick: (h) => h.salesAmount,
    format: (v) => formatCurrency(v),
    emptyNotice: '매출 파일을 시간대별로 올리면 여기서 보여드려요',
  },
  {
    key: 'visitors',
    label: '방문객',
    pick: (h) => h.visitorCount,
    format: (v) => `${formatNumber(v)}명`,
    emptyNotice: '매장 영상을 올리면 시간대별 방문객을 보여드려요',
  },
  {
    key: 'perVisitor',
    label: '방문객당 매출',
    pick: (h) => h.salesPerVisitor,
    format: (v) => formatCurrency(v),
    emptyNotice: '같은 날의 시간대별 매출과 영상이 함께 있어야 계산할 수 있어요',
  },
]

/** x축에 이름을 붙이는 시각. 24칸 모두 쓰면 좁은 화면에서 글자가 겹친다. */
const AXIS_HOURS = [0, 6, 12, 18, 23]

interface HourlyChartProps {
  data: HourlyDashboardResponse | undefined
  isPending: boolean
  isError: boolean
  onRetry: () => void
}

/**
 * 시간대별(0~23시) 매출·방문객·방문객당 매출 막대 차트.
 *
 * 차트 라이브러리 없이 flex 막대로 그린다 (CLAUDE.md "차트 라이브러리 없음").
 * 막대는 버튼이라 누르면 그 시간대 값을 위에 보여주고, 처음에는 값이 가장 큰 시간대를 고른다.
 * 값이 없는 시간대(null)는 막대를 그리지 않는다 — 0 과 "데이터 없음"은 다르다.
 */
export function HourlyChart({ data, isPending, isError, onRetry }: HourlyChartProps) {
  const [metricKey, setMetricKey] = useState<MetricKey | null>(null)
  const [selectedHour, setSelectedHour] = useState<number | null>(null)

  const hours = data?.hours ?? []
  // 고르기 전에는 데이터가 있는 첫 지표를 보여준다 (매출 CSV 없이 영상만 올린 매장).
  const metric =
    METRICS.find((m) => m.key === metricKey) ??
    METRICS.find((m) => hours.some((h) => m.pick(h) !== null)) ??
    METRICS[0]

  const values = hours.map((h) => metric.pick(h))
  const max = Math.max(0, ...values.map((v) => v ?? 0))
  const peakHour = max > 0 ? values.indexOf(max) : null
  const hasData = values.some((v) => v !== null)

  const shownHour = selectedHour ?? peakHour
  const shownValue = shownHour !== null ? values[shownHour] : null

  const selectMetric = (key: MetricKey) => {
    setMetricKey(key)
    setSelectedHour(null)
  }

  return (
    <div className={styles.card}>
      <div className={styles.head}>
        <h3 className={styles.title}>시간대별 흐름</h3>
        {data && (
          <span className={styles.period}>
            {formatDate(data.from)} ~ {formatDate(data.to)} 합계
          </span>
        )}
      </div>

      <div className={styles.tabs} role="group" aria-label="차트에 보여줄 값">
        {METRICS.map((m) => (
          <button
            key={m.key}
            type="button"
            className={styles.tab}
            aria-pressed={metric.key === m.key}
            onClick={() => selectMetric(m.key)}
          >
            {m.label}
          </button>
        ))}
      </div>

      {isPending && <p className={styles.notice}>시간대별 값을 불러오고 있어요</p>}

      {isError && (
        <p className={styles.notice}>
          시간대별 값을 불러오지 못했어요.{' '}
          <button type="button" className={styles.retry} onClick={onRetry}>
            다시 불러오기
          </button>
        </p>
      )}

      {data && !hasData && <p className={styles.notice}>{metric.emptyNotice}</p>}

      {data && hasData && (
        <>
          <p className={styles.readout} aria-live="polite">
            {shownHour !== null ? (
              <>
                <span className={styles.readoutHour}>
                  {shownHour}시{shownHour === peakHour ? ' · 가장 높아요' : ''}
                </span>
                <span className={styles.readoutValue}>
                  {shownValue !== null ? metric.format(shownValue) : '데이터 없음'}
                </span>
              </>
            ) : (
              <span className={styles.readoutHour}>막대를 눌러 시간대별 값을 확인해 보세요</span>
            )}
          </p>

          <div className={styles.plot}>
            {values.map((value, hour) => (
              <button
                key={hour}
                type="button"
                className={styles.column}
                aria-pressed={hour === shownHour}
                aria-label={`${hour}시 ${metric.label} ${value !== null ? metric.format(value) : '데이터 없음'}`}
                onClick={() => setSelectedHour(hour)}
              >
                {value !== null && (
                  <span
                    className={styles.bar}
                    data-peak={hour === peakHour}
                    // 0 이어도 있다는 걸 보이게 최소 높이를 준다.
                    style={{ height: `${max > 0 ? Math.max((value / max) * 100, 2) : 2}%` }}
                  />
                )}
              </button>
            ))}
          </div>

          <div className={styles.axis} aria-hidden="true">
            {AXIS_HOURS.map((hour) => (
              <span key={hour} style={{ left: `${((hour + 0.5) / 24) * 100}%` }}>
                {hour}시
              </span>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
