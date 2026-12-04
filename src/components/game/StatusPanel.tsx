import { ReactNode } from "react";
import { GameSummary, statusHeadline } from "@/lib/chess";

type Props = {
  summary: GameSummary;
  /** secondary line under the headline (e.g. "YOUR MOVE", "CPU THINKING") */
  detail?: ReactNode;
};

export default function StatusPanel({ summary, detail }: Props) {
  const tone = summary.gameOver
    ? "text-pink glow-pink"
    : summary.check
      ? "text-danger"
      : "text-yellow";

  return (
    <div
      className="border-2 border-line bg-surface/95 px-3 py-3 shadow-pixel"
      role="status"
      aria-live="polite"
    >
      <p className={`font-pixel text-px-sm uppercase leading-relaxed ${tone}`}>
        {statusHeadline(summary)}
      </p>
      {detail && <div className="mt-1 text-lg text-muted">{detail}</div>}
    </div>
  );
}
