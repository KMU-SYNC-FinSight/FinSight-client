import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export interface Metric {
  label: string
  /** 이미 포맷된 문자열. "—" 이면 값이 없는 것으로 취급한다. */
  value: string
  note?: string
  /** 한 줄을 다 쓰는 칸 */
  full?: boolean
  /** 값 대신 뱃지 등을 넣을 때 */
  render?: ReactNode
}

interface MetricCardProps {
  title: string
  icon?: ReactNode
  action?: ReactNode
  metrics: Metric[]
  /** 지표가 전부 비어 있을 때 대신 보여줄 안내 */
  emptyNotice?: string
}

export function MetricCard({ title, icon, action, metrics, emptyNotice }: MetricCardProps) {
  const allEmpty = metrics.every((m) => m.value === '—' && !m.render)

  return (
    <div className="overflow-hidden rounded-lg bg-surface shadow-card">
      <div className="flex items-center justify-between gap-3 border-b border-line-alt px-(--gutter) py-4">
        <h3 className="flex items-center gap-2 text-body font-semibold text-ink">
          {/* 아이콘을 브랜드색 타일에 담아 카드마다 시각적 앵커를 만든다. */}
          {icon && (
            <span className="grid size-8 place-items-center rounded-sm bg-brand-wash text-brand-ink">
              {icon}
            </span>
          )}
          {title}
        </h3>
        {action}
      </div>

      {allEmpty && emptyNotice ? (
        <p className="p-5 text-caption text-ink-2">{emptyNotice}</p>
      ) : (
        // 2열 그리드. 1px 간격을 배경색으로 만들어 선이 겹치지 않게 한다.
        <div className="grid grid-cols-2 gap-px bg-line-alt">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              // 홀수 개면 마지막 칸이 한 줄을 다 쓰게
              className={cn('bg-surface px-(--gutter) py-4', metric.full && 'col-span-full')}
            >
              <span className="block text-caption font-medium text-ink-2">{metric.label}</span>
              {metric.render ?? (
                // WDS Heading 2/Bold
                <span
                  className={cn(
                    'mt-2 block text-title font-semibold tabular-nums',
                    metric.value === '—' ? 'text-ink-4' : 'text-ink',
                  )}
                >
                  {metric.value}
                </span>
              )}
              {metric.note && (
                <span className="mt-1 block text-micro text-ink-2">{metric.note}</span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
