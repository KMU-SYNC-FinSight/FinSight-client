import { InfoIcon } from '@/components/icons'
import { Sheet } from '@/components/ui/Sheet'

/**
 * 운영 안정성 점수의 배점표.
 *
 * 배점은 서버가 응답으로 알려주지 않는다 (리포트에 오는 것은 `summary` / `evidence` 문장뿐).
 * 그래서 산출 규칙을 여기 상수로 적어 둔다 — **백엔드 배점이 바뀌면 이 표도 같이 고칠 것.**
 */
const FACTORS = [
  { label: '방문객 안정성', weight: 25 },
  { label: '매출 추세', weight: 25 },
  { label: '방문객당 매출', weight: 20 },
  { label: '꾸준한 영업', weight: 15 },
  { label: '매출 안정성', weight: 15 },
] as const

const TOTAL = FACTORS.reduce((sum, factor) => sum + factor.weight, 0)
const MAX_WEIGHT = Math.max(...FACTORS.map((factor) => factor.weight))

/** 데이터가 없는 항목에 대입하는 중립점 (배점 대비 비율) */
const NEUTRAL_RATIO = 0.6

export function ScoreFormulaSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} title="점수 계산 방법" onClose={onClose}>
      <p className="pb-5 text-body-sm leading-reading text-ink-2">
        아래 {FACTORS.length}가지 항목의 점수를 더해 {TOTAL}점 만점으로 계산해요
      </p>

      <ul className="flex flex-col gap-4">
        {FACTORS.map((factor) => (
          // 라벨 → 배점 막대 → 점수. 막대만 남는 폭을 먹는다.
          <li key={factor.label} className="grid grid-cols-[auto_1fr_auto] items-center gap-3">
            <span className="text-body-sm font-semibold text-ink">{factor.label}</span>
            {/* 막대는 배점 비교용이다. 가장 큰 배점(25점)이 꽉 찬 상태. */}
            <span className="h-2 min-w-6 overflow-hidden rounded-full bg-track" aria-hidden="true">
              <span
                className="block h-full rounded-full bg-brand"
                style={{ width: `${(factor.weight / MAX_WEIGHT) * 100}%` }}
              />
            </span>
            <span className="num min-w-10 text-right text-caption font-semibold text-ink-2">
              {factor.weight}점
            </span>
          </li>
        ))}
      </ul>

      <p className="mt-4 flex items-center justify-between border-t border-line pt-4 text-body font-semibold text-ink">
        <span>합계</span>
        <span className="num">{TOTAL}점</span>
      </p>

      <div className="mt-5 flex gap-2 rounded-md bg-sunken p-4">
        {/* 첫 줄 글자 높이에 맞춰 아이콘을 올린다 */}
        <span className="grid h-[calc(var(--fs-caption)*var(--lh-body))] shrink-0 place-items-center text-ink-3">
          <InfoIcon size={20} />
        </span>
        <p className="text-caption leading-reading text-ink-2">
          데이터가 부족한 항목은 일단 배점의 {NEUTRAL_RATIO * 100}%로 계산해요. 데이터가 쌓이면 실제
          값으로 바뀌어서 점수가 달라질 수 있어요.
        </p>
      </div>
    </Sheet>
  )
}
