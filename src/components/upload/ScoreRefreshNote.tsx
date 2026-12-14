import { CheckIcon, RefreshIcon } from "@/components/icons";
import { NoticeBox } from "@/components/ui/NoticeBox";
import type { ScoreRefreshPhase } from "@/hooks/useScoreRefresh";
import { formatScore } from "@/lib/format";

/**
 * 업로드 뒤 새 점수 계산 상태를 한 줄로 보여준다.
 * 업로드 단계(UploadStepper)와 따로 둔다 — 점수 계산은 업로드 처리 상태에 없는 서버 내부 단계다.
 */
export function ScoreRefreshNote({
  phase,
  score,
}: {
  phase: ScoreRefreshPhase;
  score: number | null;
}) {
  if (phase === "idle") return null;

  if (phase === "waiting") {
    return (
      <NoticeBox
        role="status"
        icon={
          <RefreshIcon
            size={20}
            className="animate-spin motion-reduce:animate-none"
          />
        }
      >
        새 점수를 계산하고 있어요
      </NoticeBox>
    );
  }

  if (phase === "timedOut") {
    return (
      <NoticeBox tone="warning" role="status">
        점수 계산이 늦어지고 있어요. 잠시 뒤 대시보드에서 확인해 주세요.
      </NoticeBox>
    );
  }

  return (
    <NoticeBox tone="positive" role="status" icon={<CheckIcon size={20} />}>
      {score !== null
        ? `새 점수는 ${formatScore(score)}점이에요`
        : "점수를 새로 계산했어요"}
    </NoticeBox>
  );
}
