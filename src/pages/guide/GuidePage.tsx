import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BankIcon,
  CapitalIcon,
  CardIcon,
  ChartIcon,
  DocumentIcon,
  FundIcon,
  GuaranteeIcon,
  RatingIcon,
  SavingsIcon,
  UploadIcon,
} from '@/components/icons'
import { PageBody, PageFooter } from '@/components/layout/PageBody'
import { TopBar } from '@/components/layout/TopBar'
import { Button } from '@/components/ui/Button'
import { NoticeBox } from '@/components/ui/NoticeBox'
import { Reveal } from '@/components/ui/Reveal'
import { useStores } from '@/hooks/queries'
import { PATHS } from '@/routes/paths'

/**
 * 금융기관 유형 타일.
 *
 * 실제 은행 로고를 쓰지 않는다. 특정 은행 로고를 "이 점수를 참고합니다" 옆에 붙이면
 * 존재하지 않는 제휴를 사실처럼 보여주게 되고 상표 문제도 생긴다.
 * 기관 "유형"만 보여주는 것으로 충분히 같은 메시지가 전달된다.
 */
/*
 * 기관 타일이 끝없이 흐르는 띠 (마퀴).
 *
 * 같은 목록을 두 벌 이어 붙이고 전체를 -50% 만큼 밀면 한 바퀴 끝이 처음과 같아 이음매가 안 보인다.
 * 타일이 컨테이너(408px)보다 넓어야 흐름이 보인다 — 7개 × 84px = 588px. 개수를 줄이면 흐를 게 없어진다.
 *
 * 타일 간격은 flex gap 이 아니라 타일마다 mr-3 으로 준다. gap 은 마지막 타일 뒤에 안 붙어서
 * 한 벌(588) 과 전체의 절반(582) 이 6px 어긋나 한 바퀴마다 튄다. 폭 w-18(72) + mr-3(12) = 84px.
 * 같은 이유로 애니메이션되는 줄(tileRow)에 padding 을 주면 안 된다.
 */
const INSTITUTIONS: { label: string; icon: ReactNode; color: string; bg: string }[] = [
  { label: '은행', icon: <BankIcon size={24} />, color: 'var(--info)', bg: 'var(--info-bg)' },
  {
    label: '저축은행',
    icon: <SavingsIcon size={24} />,
    color: 'var(--positive-ink)',
    bg: 'var(--positive-bg)',
  },
  {
    label: '캐피탈',
    icon: <CapitalIcon size={24} />,
    color: 'var(--brand-ink)',
    bg: 'var(--brand-dim)',
  },
  // --warning 은 이 배경 위에서 2.71:1 로 그래픽 최소 대비(3:1)에 못 미친다.
  {
    label: '카드사',
    icon: <CardIcon size={24} />,
    color: 'var(--warning-ink)',
    bg: 'var(--warning-bg)',
  },
  {
    label: '보증재단',
    icon: <GuaranteeIcon size={24} />,
    color: 'var(--ink-2)',
    bg: 'var(--neutral-bg)',
  },
  {
    label: '신용평가사',
    icon: <RatingIcon size={24} />,
    color: 'var(--info)',
    bg: 'var(--info-bg)',
  },
  {
    label: '정책자금',
    icon: <FundIcon size={24} />,
    color: 'var(--positive-ink)',
    bg: 'var(--positive-bg)',
  },
]

const STEPS = [
  {
    icon: <UploadIcon size={20} />,
    title: '매장 데이터를 올려요',
    desc: '매장 안을 찍은 영상과 날짜별 매출 CSV를 올려요',
  },
  {
    icon: <ChartIcon size={20} />,
    title: '방문객과 매출을 분석해요',
    desc: '영상으로 방문객 수와 머문 시간을, CSV로 매출 흐름을 계산해요',
  },
  {
    icon: <DocumentIcon size={20} />,
    title: '점수와 근거가 나와요',
    desc: '운영 점수와 그 이유를 함께 보여드려요',
  },
]

function InstitutionTile({
  item,
  ariaHidden = false,
}: {
  item: (typeof INSTITUTIONS)[number]
  ariaHidden?: boolean
}) {
  return (
    <div
      className="mr-3 flex w-18 shrink-0 flex-col items-center gap-2"
      aria-hidden={ariaHidden || undefined}
    >
      <span
        className="grid size-14 place-items-center rounded-xl bg-surface shadow-card"
        style={{ background: item.bg, color: item.color }}
      >
        {item.icon}
      </span>
      <span className="text-center text-micro font-medium whitespace-nowrap text-ink-2">
        {item.label}
      </span>
    </div>
  )
}

export function GuidePage() {
  const navigate = useNavigate()
  const { data: stores } = useStores()
  const hasStores = Boolean(stores && stores.length > 0)

  return (
    <div className="flex flex-auto flex-col bg-surface">
      <TopBar title="사용 방법" back backTo={PATHS.stores} />

      <PageBody flush hasFooter>
        <section className="bg-brand-wash pt-2 pb-8">
          <div className="px-(--gutter)">
            <h2 className="text-display font-bold whitespace-pre-line text-ink">
              {'매장 운영 데이터가\n금융기관의 참고 자료가 돼요'}
            </h2>
            <p className="mt-2 text-body-sm font-semibold text-brand-ink">
              매출과 방문객 흐름을 점수 하나로 정리해 드려요
            </p>
          </div>

          {/*
            같은 목록을 두 벌 이어 붙이고 -50% 를 밀어 이음매 없이 흐르게 한다.
            두 번째 벌은 화면 낭독기에 중복으로 읽히지 않도록 숨긴다.
          */}
          <div
            className={`group mt-6 overflow-hidden mask-[linear-gradient(to_right,transparent,black_var(--gutter),black_calc(100%-var(--gutter)),transparent)] motion-reduce:overflow-x-auto motion-reduce:mask-none no-scrollbar`}
          >
            <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused] group-active:[animation-play-state:paused] motion-reduce:animate-none">
              {INSTITUTIONS.map((item) => (
                <InstitutionTile key={item.label} item={item} />
              ))}
              {INSTITUTIONS.map((item) => (
                <InstitutionTile key={`${item.label}-dup`} item={item} ariaHidden />
              ))}
            </div>
          </div>
        </section>

        {/* 아래 섹션들은 스크롤해 들어올 때 하나씩 떠오른다. */}
        <Reveal>
          <section className="px-(--gutter) pt-10">
            <span className="mb-3 inline-flex items-center rounded-badge bg-fill px-1.5 py-1 text-micro font-medium text-brand-ink">
              사장님
            </span>
            <h3 className="text-title font-semibold whitespace-pre-line text-ink">
              {'점수를 보면서\n매장을 관리해요'}
            </h3>
            <p className="mt-3 text-body text-ink-2">
              데이터를 올릴 때마다 점수를 새로 계산해요. 방문객이 줄었는지, 매출이 흔들리는지 숫자로
              바로 확인할 수 있어요.
            </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="px-(--gutter) pt-10">
            <span className="mb-3 inline-flex items-center rounded-badge bg-fill px-1.5 py-1 text-micro font-medium text-brand-ink">
              금융기관
            </span>
            <h3 className="text-title font-semibold whitespace-pre-line text-ink">
              {'재무제표 밖의\n운영 상태를 봐요'}
            </h3>
            <p className="mt-3 text-body text-ink-2">
              매장이 실제로 어떻게 돌아가는지는 서류만으로 알기 어려워요. 매장 데이터로 만든 점수가
              그 빈자리를 채워요.
            </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="px-(--gutter) pt-10">
            <h3 className="text-title font-semibold whitespace-pre-line text-ink">
              점수는 이렇게 만들어요
            </h3>
            <ol className="mt-8 flex flex-col gap-3">
              {/* Reveal 은 div 를 그리므로 ol 의 직계 자식이 되면 안 된다 (li 만 허용).
                  li 안쪽에 두고 스텝 스타일을 그 아래 div 로 옮겼다. */}
              {STEPS.map((step, i) => (
                <li key={step.title}>
                  {/* 세 단계는 순서대로 올라와야 "1 → 2 → 3" 흐름이 읽힌다. */}
                  <Reveal delay={i * 90}>
                    <div className="flex items-start gap-3 rounded-lg border border-line p-4">
                      <span className="grid size-10 shrink-0 place-items-center rounded-md bg-brand-wash text-brand-ink">
                        {step.icon}
                      </span>
                      <span className="block min-w-0 flex-auto">
                        <span className="block text-body font-semibold text-ink">{step.title}</span>
                        <span className="mt-1 block text-caption text-ink-2">{step.desc}</span>
                      </span>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </section>
        </Reveal>

        <Reveal>
          <div className="px-(--gutter) pt-10 pb-8">
            <NoticeBox tone="neutral">
              FinSight 점수는 운영 상태를 참고하는 지표예요. 신용등급이나 대출 심사 결과는 아니에요.
              위 기관 유형은 활용 예시이고, 실제 제휴 기관은 아니에요.
            </NoticeBox>
          </div>
        </Reveal>
      </PageBody>

      <PageFooter>
        <Button variant="brand" onClick={() => navigate(hasStores ? PATHS.stores : PATHS.storeNew)}>
          {hasStores ? '내 매장 점수 보기' : '매장 등록하고 시작하기'}
        </Button>
      </PageFooter>
    </div>
  )
}
