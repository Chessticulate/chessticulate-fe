"use client";

import { useEffect, useState } from "react";
import Modal from "@/components/ui/Modal";
import PixelButton from "@/components/ui/PixelButton";
import PixelIcon from "@/components/ui/PixelIcon";

type Props = {
  open: boolean;
  /** e.g. "YOU WIN!", "YOU LOSE", "DRAW" */
  result: string;
  /** e.g. "CHECKMATE", "THREE-FOLD REPETITION" */
  reason?: string;
  tone: "win" | "lose" | "neutral";
  continueLabel?: string;
  onContinue?: () => void;
  onClose: () => void;
};

function Countdown() {
  const [n, setN] = useState(9);
  useEffect(() => {
    if (n <= 0) return;
    const id = window.setTimeout(() => setN((v) => v - 1), 1000);
    return () => window.clearTimeout(id);
  }, [n]);
  return (
    <span
      className="font-pixel text-px-2xl text-yellow glow-yellow"
      aria-hidden="true"
    >
      {n}
    </span>
  );
}

export default function GameOverModal({
  open,
  result,
  reason,
  tone,
  continueLabel = "Yes",
  onContinue,
  onClose,
}: Props) {
  const resultTone =
    tone === "win"
      ? "text-success"
      : tone === "lose"
        ? "text-danger"
        : "text-cyan glow-cyan";

  return (
    <Modal open={open} onClose={onClose} labelledBy="game-over-title">
      <h2
        id="game-over-title"
        className="font-pixel text-px-xl uppercase text-pink glow-pink sm:text-px-2xl"
      >
        Game over
      </h2>
      <p
        className={`mt-4 font-pixel text-px-base uppercase sm:text-px-lg ${resultTone}`}
      >
        {result}
      </p>
      {reason && <p className="mt-2 text-xl uppercase text-muted">{reason}</p>}

      {onContinue ? (
        <>
          <div className="mt-6 flex items-center justify-center gap-4">
            <span className="font-pixel text-px-sm uppercase text-ink">
              Continue?
            </span>
            <Countdown />
          </div>
          <div className="mt-5 flex justify-center gap-3">
            <PixelButton variant="primary" onClick={onContinue}>
              <PixelIcon name="arrow" className="h-2.5 w-2.5 animate-blink" />
              {continueLabel}
            </PixelButton>
            <PixelButton variant="ghost" onClick={onClose}>
              No
            </PixelButton>
          </div>
        </>
      ) : (
        <div className="mt-6 flex justify-center">
          <PixelButton variant="primary" onClick={onClose}>
            OK
          </PixelButton>
        </div>
      )}
    </Modal>
  );
}
