import { useParams } from 'react-router-dom'
import { API_CODES, toApiError } from '@/api/client'
import { ChartIcon, DocumentIcon, TableIcon, VideoIcon } from '@/components/icons'
import { PageBody } from '@/components/layout/PageBody'
import { TopBar } from '@/components/layout/TopBar'
import { Badge } from '@/components/ui/Badge'
import { ErrorState, LoadingState } from '@/components/ui/States'
import { ListRow } from '@/components/ui/Surface'
import { SalesUploadSection } from '@/components/upload/SalesUploadSection'
import { VideoUploadSection } from '@/components/upload/VideoUploadSection'
import { useStore } from '@/hooks/queries'
import { businessTypeLabel, formatDate, formatNumber } from '@/lib/format'
import { PATHS } from '@/routes/paths'

export function StoreDetailPage() {
  const { storeId: storeIdParam } = useParams<{ storeId: string }>()
  const storeId = Number(storeIdParam)
  const isValidId = Number.isInteger(storeId) && storeId > 0

  const { data: store, isPending, isError, error, refetch } = useStore(isValidId ? storeId : null)

  if (!isValidId) {
    return (
      <>
        <TopBar title="매장" back backTo={PATHS.stores} bordered />
        <PageBody>
          <ErrorState title="주소가 잘못됐어요" message="매장 정보를 찾지 못했어요" />
        </PageBody>
      </>
    )
  }

  return (
    <>
      <TopBar title="매장 상세" back backTo={PATHS.stores} bordered />

      <PageBody>
        {isPending && <LoadingState label="매장 정보를 불러오고 있어요" />}

        {isError &&
          // 남의 매장이나 없는 매장은 404 STORE_NOT_FOUND 로 온다. 장애가 아니므로 안내로 처리한다.
          (toApiError(error).code === API_CODES.STORE_NOT_FOUND ? (
            <ErrorState
              title="매장을 찾지 못했어요"
              message="없어졌거나 볼 권한이 없는 매장이에요"
            />
          ) : (
            <ErrorState
              title="매장 정보를 불러오지 못했어요"
              message={toApiError(error).message}
              onRetry={() => refetch()}
            />
          ))}

        {store && (
          <>
            <section className="px-(--gutter) pb-(--section-y)">
              <div className="flex items-center gap-3">
                <h2 className="min-w-0 flex-[0_1_auto] text-display font-bold">{store.name}</h2>
                <Badge tone="brand" size="lg">
                  {businessTypeLabel(store.businessType)}
                </Badge>
              </div>

              <dl className="mt-5 border-t border-line-alt">
                <div className="flex items-baseline justify-between gap-4 border-b border-line-alt py-3 text-body-sm">
                  <dt className="shrink-0 text-ink-2">주소</dt>
                  <dd className="min-w-0 text-right font-semibold break-keep text-ink">
                    {store.address || '—'}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-b border-line-alt py-3 text-body-sm">
                  <dt className="shrink-0 text-ink-2">좌석 수</dt>
                  <dd className={`min-w-0 text-right font-semibold break-keep text-ink num`}>
                    {store.seatCount !== undefined && store.seatCount !== null
                      ? `${formatNumber(store.seatCount)}석`
                      : '—'}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-b border-line-alt py-3 text-body-sm">
                  <dt className="shrink-0 text-ink-2">개업일</dt>
                  <dd className={`min-w-0 text-right font-semibold break-keep text-ink num`}>
                    {formatDate(store.openedAt)}
                  </dd>
                </div>
              </dl>
            </section>

            <nav className="border-t border-line px-(--gutter)">
              <ListRow
                icon={<ChartIcon size={24} />}
                title="대시보드"
                description="운영 점수와 방문객·매출 보기"
                to={PATHS.dashboardOf(store.storeId)}
              />
              <ListRow
                icon={<DocumentIcon size={24} />}
                title="금융기관용 리포트"
                description="금융기관에 보여줄 점수와 근거"
                to={PATHS.report(store.storeId)}
              />
            </nav>

            <div className="flex flex-col border-t border-line bg-surface-alt">
              <section className="px-(--gutter) py-(--section-y) not-first:border-t not-first:border-line">
                <h3 className="flex items-center gap-3 text-section font-semibold text-ink">
                  <span className="grid size-8 shrink-0 place-items-center rounded-sm bg-brand text-on-brand">
                    <VideoIcon size={20} />
                  </span>
                  매장 영상 올리기
                </h3>
                <p className="mt-3 mb-5 text-caption text-ink-2">
                  매장 안을 찍은 영상을 올리면 방문객 수와 머문 시간을 분석해요
                </p>
                <VideoUploadSection storeId={store.storeId} />
              </section>

              <section className="px-(--gutter) py-(--section-y) not-first:border-t not-first:border-line">
                <h3 className="flex items-center gap-3 text-section font-semibold text-ink">
                  <span className="grid size-8 shrink-0 place-items-center rounded-sm bg-brand text-on-brand">
                    <TableIcon size={20} />
                  </span>
                  매출 파일 올리기
                </h3>
                <p className="mt-3 mb-5 text-caption text-ink-2">
                  날짜별이나 시간대별 매출 CSV를 올리면 매출 흐름과 방문객당 매출을 계산해요
                </p>
                <SalesUploadSection storeId={store.storeId} />
              </section>
            </div>
          </>
        )}
      </PageBody>
    </>
  )
}
