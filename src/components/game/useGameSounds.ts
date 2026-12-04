"use client";

import { useEffect, useRef } from "react";
import { Color } from "@/types";
import { GameSummary } from "@/lib/chess";
import { sfx } from "@/lib/sound";

/**
 * Plays chiptune effects as moves are added to `moves` -- covers the user's
 * own moves, CPU replies and opponent moves arriving from the server alike.
 * `player` decides between the win/lose jingles (null = neutral, e.g. sandbox).
 */
export function useGameSounds(
  moves: string[],
  summary: GameSummary,
  player: Color | null,
) {
  const prevCount = useRef(moves.length);

  useEffect(() => {
    const grew = moves.length > prevCount.current;
    prevCount.current = moves.length;
    if (!grew) return;

    if (summary.gameOver) {
      if (summary.draw) sfx.draw();
      else if (!player || summary.winner === player) sfx.win();
      else sfx.lose();
      return;
    }
    const last = moves[moves.length - 1] ?? "";
    if (last.includes("+") || summary.check) sfx.check();
    else if (last.includes("x")) sfx.capture();
    else sfx.move();
  }, [moves, summary, player]);
}
