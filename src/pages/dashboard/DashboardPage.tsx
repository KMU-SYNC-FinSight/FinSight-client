import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { API_CODES, isApiCode, toApiError } from '@/api/client'
import type { DashboardResponse } from '@/api/types'
import {
  DocumentIcon,
  HelpIcon,
  StoreIcon,
  SwapIcon,
  TableIcon,
  UserIcon,
} from '@/components/icons'
import { PageBody } from '@/components/layout/PageBody'
import { TopBar } from '@/components/layout/TopBar'
import { Badge } from '@/components/ui/Badge'
import { DashboardSkeleton } from '@/components/ui/Skeletons'
import { ErrorState } from '@/components/ui/States'
import { ListRow } from '@/components/ui/Surface'
import { HourlyChart } from '@/components/dashboard/HourlyChart'
import { MetricCard, type Metric } from '@/components/dashboard/MetricGrid'
import { ScoreCarousel } from '@/components/score/ScoreCarousel'
import { ScoreFormulaSheet } from '@/components/score/ScoreFormulaSheet'
import { ScoreGauge } from '@/components/score/ScoreGauge'
import { useDashboard, useHourlyDashboard, useReport } from '@/hooks/queries'
import {
  congestionLabel,
  congestionTone,
  formatCurrency,
  formatDuration,
  formatNumber,
  formatPeople,
} from '@/lib/format'
import { buildSlides } from '@/lib/slides'
import { PATHS } from '@/routes/paths'

export function DashboardPage() {
  const navigate = useNavigate()
  const { storeId: storeIdParam } = useParams<{ storeId: string }>()
  const storeId = Number(storeIdParam)
  const isValidId = Number.isInteger(storeId) && storeId > 0

  const dashboard = useDashboard(isValidId ? storeId : null)
  // 게이지 옆 슬라이드에 쓸 summary/evidence 는 리포트 API 에만 있어 함께 호출한다.
  const report = useReport(isValidId ? storeId : null)
  const hourly = useHourlyDashboard(isValidId ? storeId : null)

  if (!isValidId) {
    return (
      <>
        <TopBar title="대시보드" bordered />
        <PageBody>
          <ErrorState title="주소가 잘못됐어요" message="매장 정보를 찾지 못했어요" />
        </PageBody>
      </>
    )
  }

  const data = dashboard.data

  return (
    <>
      <TopBar
        title="대시보드"
        bordered
        actions={
          <button
            type="button"
            className="flex h-8 items-center gap-0.5 rounded-sm bg-fill-alt px-2 text-body-sm font-medium text-ink-2 active:bg-fill"
            onClick={() => navigate(PATHS.stores)}
          >
            <SwapIcon size={20} />
            매장 바꾸기
          </button>
        }
      />

      <PageBody>
        {dashboard.isPending && <DashboardSkeleton />}

        {dashboard.isError && (
          <ErrorState
            title="대시보드를 불러오지 못했어요"
            message={toApiError(dashboard.error).message}
            onRetry={() => dashboard.refetch()}
          />
        )}

        {data && (
          <>
            <section className="mt-[calc(--spacing(5)-var(--page-top))] px-(--gutter) pb-8">
              {data.storeName && (
                <p className="mb-4 text-center text-title font-semibold text-ink">
                  {data.storeName}
                </p>
              )}
              <ScoreGauge
                score={data.operationScore}
                grade={data.grade}
                riskLevel={data.riskLevel}
              />
            </section>

            <ScoreExplanation
              summary={report.data?.summary}
              evidence={report.data?.evidence}
              isPending={report.isPending}
              error={report.isError ? report.error : null}
              storeId={storeId}
            />

            <div className="flex flex-col gap-4 border-t border-line bg-surface-alt px-(--gutter) py-(--section-y)">
              <h2 className="text-section font-semibold text-ink">방문객과 매출</h2>

              <MetricCard
                title="방문객"
                icon={<UserIcon size={20} />}
                emptyNotice="매장 영상을 올리면 방문객 지표를 보여드려요"
                metrics={visitorMetrics(data)}
              />

              <MetricCard
                title="매출"
                icon={<TableIcon size={20} />}
                emptyNotice="매출 파일을 올리면 매출 지표를 보여드려요"
                metrics={salesMetrics(data)}
              />

              <HourlyChart
                data={hourly.data}
                isPending={hourly.isPending}
                isError={hourly.isError}
                onRetry={() => hourly.refetch()}
              />
            </div>

            <nav className="px-(--gutter) pt-2 pb-4">
              <ListRow
                icon={<DocumentIcon size={24} />}
                title="금융기관용 리포트"
                description="금융기관에 보여줄 점수와 근거"
                to={PATHS.report(storeId)}
              />
              <ListRow
                icon={<StoreIcon size={24} />}
                title="데이터 올리기"
                description="영상이나 매출 파일 추가"
                to={PATHS.storeDetail(storeId)}
              />
            </nav>
          </>
        )}
      </PageBody>
    </>
  )
}

/** 게이지 아래 설명 슬라이드. 리포트 호출 결과에 따라 상태를 나눈다. */
function ScoreExplanation({
  summary,
  evidence,
  isPending,
  error,
  storeId,
}: {
  summary?: string | null
  evidence?: string[] | null
  isPending: boolean
  error: unknown
  storeId: number
}) {
  const [formulaOpen, setFormulaOpen] = useState(false)
  const slides = buildSlides(summary ?? undefined, evidence ?? undefined)

  // 점수 산출 전에는 리포트가 404 SCORE_NOT_READY 로 온다.
  // 이건 오류가 아니라 "데이터를 더 올려야 한다"는 정상 상태다.
  const notReady = error !== null && isApiCode(error, API_CODES.SCORE_NOT_READY)
  const realError = error !== null && !notReady

  return (
    <section className="pb-8">
      <div className="flex items-center justify-between gap-3 px-(--gutter) pb-3">
        <div className="flex min-w-0 items-center gap-1">
          <h2 className="text-section font-semibold text-ink">이 점수는 이렇게 나왔어요</h2>
          {/* 배점표는 상시 노출하지 않는다 — 필요할 때만 시트로 열어 본다 */}
          <button
            type="button"
            className="grid size-8 shrink-0 place-items-center rounded-full text-ink-4 active:bg-fill active:text-ink-2"
            onClick={() => setFormulaOpen(true)}
            aria-label="점수 계산 방법 보기"
          >
            <HelpIcon size={20} />
          </button>
        </div>
        {!isPending && !error && slides.length > 1 && (
          <span className="shrink-0 text-caption text-ink-2">옆으로 넘겨 보세요</span>
        )}
      </div>

      <ScoreFormulaSheet open={formulaOpen} onClose={() => setFormulaOpen(false)} />

      {isPending && (
        <p className="mx-(--gutter) rounded-lg border border-line p-5 text-body-sm text-ink-2">
          점수 설명을 불러오고 있어요
        </p>
      )}

      {!isPending && notReady && (
        <p className="mx-(--gutter) rounded-lg border border-line p-5 text-body-sm text-ink-2">
          <Link
            to={PATHS.storeDetail(storeId)}
            className="font-semibold text-ink underline underline-offset-3"
          >
            영상이나 매출 파일을 올리면
          </Link>{' '}
          점수와 그 이유를 여기서 보여드려요
        </p>
      )}

      {!isPending && realError && (
        <p className="mx-(--gutter) rounded-lg border border-line p-5 text-body-sm text-ink-2">
          점수 설명을 불러오지 못했어요. 지표는 아래에서 볼 수 있어요.
        </p>
      )}

      {!isPending && !error && slides.length === 0 && (
        <p className="mx-(--gutter) rounded-lg border border-line p-5 text-body-sm text-ink-2">
          아직 점수의 근거가 없어요. 영상이나 매출 파일을 올리면 여기서 보여드려요.
        </p>
      )}

      {!isPending && !error && slides.length > 0 && <ScoreCarousel slides={slides} />}
    </section>
  )
}

function visitorMetrics(data: DashboardResponse): Metric[] {
  const v = data.visitorMetrics
  return [
    { label: '평균 동시 인원', value: formatPeople(v?.averageOccupancy) },
    { label: '최대 동시 인원', value: formatPeople(v?.peakOccupancy) },
    {
      label: '방문객 수',
      value: v?.trackedObjectCount !== undefined ? `${formatNumber(v.trackedObjectCount)}명` : '—',
      note: '영상에서 센 사람 수',
    },
    { label: '평균 머문 시간', value: formatDuration(v?.averageDwellSeconds) },
    {
      label: '혼잡도',
      value: congestionLabel(v?.congestionLevel),
      full: true,
      render: v?.congestionLevel ? (
        <span className="mt-1.5 block">
          <Badge tone={congestionTone(v.congestionLevel)} size="lg">
            {congestionLabel(v.congestionLevel)}
          </Badge>
        </span>
      ) : undefined,
    },
  ]
}

function salesMetrics(data: DashboardResponse): Metric[] {
  const s = data.salesMetrics
  return [
    { label: '총 매출', value: formatCurrency(s?.salesAmount), full: true },
    {
      label: '결제 건수',
      value: s?.transactionCount !== undefined ? `${formatNumber(s.transactionCount)}건` : '—',
    },
    {
      label: '방문객당 매출',
      value: formatCurrency(s?.salesPerTrackedObject),
      note: '총 매출 ÷ 방문객 수',
    },
  ]
}
