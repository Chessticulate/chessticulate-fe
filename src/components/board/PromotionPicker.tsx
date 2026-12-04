"use client";

import { useEffect, useRef } from "react";
import { Color } from "@/types";
import PixelPiece from "@/components/board/PixelPiece";

const ORDER = ["Q", "R", "B", "N"] as const;
const NAMES: Record<string, string> = {
  Q: "Queen",
  R: "Rook",
  B: "Bishop",
  N: "Knight",
};

type Props = {
  color: Color;
  /** display column (0 = left edge) of the promotion square */
  column: number;
  /** true when the promotion square is on the top display row */
  fromTop: boolean;
  onPick: (piece: "Q" | "R" | "B" | "N") => void;
  onCancel: () => void;
};

export default function PromotionPicker({
  color,
  column,
  fromTop,
  onPick,
  onCancel,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const items = fromTop ? ORDER : [...ORDER].reverse();

  useEffect(() => {
    // queen is closest to the promotion square
    const buttons = ref.current?.querySelectorAll("button");
    buttons?.[fromTop ? 0 : buttons.length - 1]?.focus();
  }, [fromTop]);

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="Choose promotion piece"
      className="absolute z-50 flex flex-col border-2 border-yellow bg-surface shadow-glow-yellow"
      style={{
        left: `${column * 12.5}%`,
        top: fromTop ? 0 : "50%",
        width: "12.5%",
        height: "50%",
      }}
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          onCancel();
        }
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          const buttons = Array.from(
            ref.current?.querySelectorAll("button") ?? [],
          );
          const i = buttons.indexOf(
            document.activeElement as HTMLButtonElement,
          );
          const next = e.key === "ArrowDown" ? i + 1 : i - 1;
          buttons[(next + buttons.length) % buttons.length]?.focus();
        }
      }}
    >
      {items.map((p) => (
        <button
          key={p}
          type="button"
          aria-label={`Promote to ${NAMES[p]}`}
          title={NAMES[p]}
          className="flex-1 p-[6%] hover:bg-yellow/30 focus-visible:bg-yellow/30 focus-visible:outline-none"
          onClick={() => onPick(p)}
        >
          <PixelPiece
            piece={color === "white" ? p : p.toLowerCase()}
            className="h-full w-full"
          />
        </button>
      ))}
    </div>
  );
}
