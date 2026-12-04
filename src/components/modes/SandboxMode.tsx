"use client";

import { Dispatch, SetStateAction, useState } from "react";
import { InitShallowpinkState, ShallowpinkData } from "@/types";
import { AppliedMove, material, summarize } from "@/lib/chess";
import Chessboard from "@/components/board/Chessboard";
import GameView from "@/components/game/GameView";
import PlayerBar from "@/components/game/PlayerBar";
import StatusPanel from "@/components/game/StatusPanel";
import MoveHistory from "@/components/game/MoveHistory";
import FenPanel from "@/components/game/FenPanel";
import GameOverModal from "@/components/game/GameOverModal";
import { useGameSounds } from "@/components/game/useGameSounds";
import PixelButton from "@/components/ui/PixelButton";
import PixelIcon from "@/components/ui/PixelIcon";
import Panel from "@/components/ui/Panel";

type Props = {
  game: ShallowpinkData;
  setGame: Dispatch<SetStateAction<ShallowpinkData>>;
};

export default function SandboxMode({ game, setGame }: Props) {
  const summary = summarize(game.fen, game.status);
  const mat = material(game.fen);
  const [dismissedFen, setDismissedFen] = useState<string | null>(null);

  useGameSounds(game.move_hist, summary, null);

  const onMove = (m: AppliedMove) =>
    setGame((prev) => ({
      ...prev,
      fen: m.fen,
      states: m.states,
      status: m.status,
      move_hist: [...prev.move_hist, m.san],
      lastMove: m.lastMove,
    }));

  const reset = () =>
    setGame((prev) => ({
      ...InitShallowpinkState(),
      perspective: prev.perspective,
    }));

  const flip = () =>
    setGame((prev) => ({
      ...prev,
      perspective: prev.perspective === "white" ? "black" : "white",
    }));

  const loadFen = (fen: string) =>
    setGame((prev) => ({
      ...InitShallowpinkState(),
      perspective: prev.perspective,
      fen,
    }));

  const bar = (color: "white" | "black") => (
    <PlayerBar
      name={color === "white" ? "White" : "Black"}
      color={color}
      toMove={!summary.gameOver && summary.turn === color}
      captured={mat.capturedBy[color]}
      lead={color === "white" ? mat.balance : -mat.balance}
    />
  );
  const bottom = game.perspective;
  const top = bottom === "white" ? "black" : "white";

  return (
    <>
      <GameView
        heading={
          <h1 className="font-pixel text-px-sm uppercase text-cyan glow-cyan">
            Free play <span className="text-muted">{"// hot seat"}</span>
          </h1>
        }
        top={bar(top)}
        bottom={bar(bottom)}
        board={
          <Chessboard
            fen={game.fen}
            states={game.states}
            perspective={game.perspective}
            lastMove={game.lastMove}
            movable="both"
            onMove={onMove}
            ariaLabel="Sandbox board"
          />
        }
        side={
          <>
            <StatusPanel summary={summary} />
            <Panel title="Controls">
              <div className="grid grid-cols-2 gap-2">
                <PixelButton onClick={flip} block>
                  <PixelIcon name="flip" className="h-3 w-3" /> Flip
                </PixelButton>
                <PixelButton onClick={reset} variant="ghost" block>
                  Reset
                </PixelButton>
              </div>
            </Panel>
            <MoveHistory moves={game.move_hist} fen={game.fen} />
            <FenPanel fen={game.fen} onLoadFen={loadFen} />
          </>
        }
      />
      <GameOverModal
        open={summary.gameOver && dismissedFen !== game.fen}
        result={
          summary.draw
            ? "Draw game"
            : `${summary.winner === "white" ? "White" : "Black"} wins!`
        }
        reason={summary.status}
        tone="neutral"
        continueLabel="New game"
        onContinue={reset}
        onClose={() => setDismissedFen(game.fen)}
      />
    </>
  );
}
