"use client";

import { useEffect, useRef } from "react";
import Panel from "@/components/ui/Panel";

type Props = {
  moves: string[];
  /** current position; used to tell whether the game started with black to move */
  fen?: string;
  className?: string;
};

export default function MoveHistory({ moves, fen, className = "" }: Props) {
  // a custom FEN may start with black to move: pad so moves land in the right column
  const toMove = fen?.split(" ")[1] === "b" ? "black" : "white";
  const startedWithBlack =
    !!fen && (toMove === "black") === (moves.length % 2 === 0);
  const padded = startedWithBlack ? ["...", ...moves] : moves;

  const scrollRef = useRef<HTMLDivElement>(null);

  // pair moves into numbered rows: 1. e4 e5
  const rows: { n: number; white: string; black?: string }[] = [];
  padded.forEach((m, i) => {
    if (i % 2 === 0) rows.push({ n: rows.length + 1, white: m });
    else rows[rows.length - 1].black = m;
  });

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [moves.length]);

  const last = padded.length - 1;

  return (
    <Panel
      title="Move log"
      actions={
        <span className="font-pixel text-px-xs text-muted">
          {String(moves.length).padStart(3, "0")}
        </span>
      }
      className={`lg:flex lg:min-h-[9rem] lg:flex-1 lg:flex-col ${className}`}
      bodyClassName="p-0 lg:flex lg:min-h-0 lg:flex-1 lg:flex-col"
    >
      <div
        ref={scrollRef}
        className="h-40 overflow-y-auto px-2 py-1 lg:h-auto lg:min-h-0 lg:flex-1"
        tabIndex={0}
        aria-label="Move history"
      >
        {rows.length === 0 ? (
          <p className="px-1 py-2 text-lg text-muted">
            No moves yet. Make the first move!
          </p>
        ) : (
          <ol className="grid grid-cols-[2.5rem_1fr_1fr] text-xl leading-snug">
            {rows.map((r) => (
              <li key={r.n} className="contents">
                <span className="py-0.5 pr-2 text-right text-muted">
                  {r.n}.
                </span>
                <span
                  className={`px-1 py-0.5 ${2 * (r.n - 1) === last ? "bg-pink/20 text-pink" : "text-ink"}`}
                >
                  {r.white}
                </span>
                <span
                  className={`px-1 py-0.5 ${2 * (r.n - 1) + 1 === last ? "bg-pink/20 text-pink" : "text-ink"}`}
                >
                  {r.black ?? ""}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </Panel>
  );
}
