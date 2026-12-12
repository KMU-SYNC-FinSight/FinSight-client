import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { toApiError } from '@/api/client'
import type { AuthProvider, UserStatus } from '@/api/types'
import { InfoIcon, LogoutIcon } from '@/components/icons'
import { PageBody } from '@/components/layout/PageBody'
import { TopBar } from '@/components/layout/TopBar'
import { Badge, type BadgeTone } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ErrorState, LoadingState } from '@/components/ui/States'
import { ListRow } from '@/components/ui/Surface'
import { useMe } from '@/hooks/queries'
import { roleLabel } from '@/lib/format'
import { PATHS } from '@/routes/paths'
import { useAuthStore } from '@/store/authStore'

const PROVIDER_LABELS: Record<AuthProvider, string> = {
  LOCAL: '이메일',
  KAKAO: '카카오',
}

const STATUS_META: Record<UserStatus, { label: string; tone: BadgeTone }> = {
  ACTIVE: { label: '정상', tone: 'positive' },
  SUSPENDED: { label: '이용 정지', tone: 'warning' },
  WITHDRAWN: { label: '탈퇴', tone: 'danger' },
}

export function MyPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const logout = useAuthStore((s) => s.logout)
  const { data: me, isPending, isError, error, refetch } = useMe()

  const handleLogout = () => {
    // 로그아웃 API 가 명세에 없다. 토큰을 지우고 캐시를 비우는 것이 전부다.
    logout()
    queryClient.clear()
    navigate(PATHS.login, { replace: true })
  }

  const status = me?.status ? STATUS_META[me.status] : null

  return (
    <>
      <TopBar title="내 정보" bordered />

      <PageBody>
        {isPending && <LoadingState label="내 정보를 불러오고 있어요" />}

        {isError && (
          <ErrorState
            title="내 정보를 불러오지 못했어요"
            message={toApiError(error).message}
            onRetry={() => refetch()}
          />
        )}

        {me && (
          <>
            <div className="px-(--gutter) pb-6">
              <div className="flex items-center gap-4">
                <span
                  className="grid size-15 shrink-0 place-items-center rounded-lg bg-brand text-display font-bold text-on-brand"
                  aria-hidden="true"
                >
                  {me.name?.trim().charAt(0) || '?'}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-title font-semibold text-ink">{me.name}</p>
                  <p className="mt-1 truncate text-body-sm text-ink-2">{me.email}</p>
                </div>
              </div>
            </div>

            <p className="px-(--gutter) pb-3 text-caption font-semibold text-ink-2">계정 정보</p>
            <div className="mx-(--gutter) overflow-hidden rounded-lg border border-line">
              <div className="flex items-center justify-between gap-3 px-4 py-3 text-body-sm not-first:border-t not-first:border-line-alt">
                <span className="shrink-0 text-ink-2">권한</span>
                <span className="text-right font-semibold break-all text-ink">
                  {roleLabel(me.role)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-3 text-body-sm not-first:border-t not-first:border-line-alt">
                <span className="shrink-0 text-ink-2">로그인 방식</span>
                <span className="text-right font-semibold break-all text-ink">
                  {PROVIDER_LABELS[me.provider] ?? me.provider}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-3 text-body-sm not-first:border-t not-first:border-line-alt">
                <span className="shrink-0 text-ink-2">계정 상태</span>
                <span className="text-right font-semibold break-all text-ink">
                  {status ? <Badge tone={status.tone}>{status.label}</Badge> : me.status}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-3 text-body-sm not-first:border-t not-first:border-line-alt">
                <span className="shrink-0 text-ink-2">회원 번호</span>
                <span className={`text-right font-semibold break-all text-ink num`}>
                  {me.userId}
                </span>
              </div>
            </div>

            {/* 메인의 소개 카드를 닫아도 사용 방법에 다시 들어올 수 있어야 한다. */}
            <nav className="px-(--gutter) py-5">
              <ListRow
                icon={<InfoIcon size={24} />}
                title="사용 방법"
                description="점수를 만드는 방법과 쓰이는 곳"
                to={PATHS.guide}
              />
            </nav>

            <div className="border-t border-line px-(--gutter) pt-8">
              <Button variant="secondary" onClick={handleLogout}>
                <LogoutIcon size={20} />
                로그아웃
              </Button>
            </div>

            <p className="px-(--gutter) pt-6 text-center text-caption text-ink-2">
              FinSight · 매장 운영 분석 서비스
            </p>
          </>
        )}
      </PageBody>
    </>
  )
}
