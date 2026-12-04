"use client";

import { Dispatch, SetStateAction, useState } from "react";
import { Color, GameData, Jwt } from "@/types";
import { AppliedMove, material, summarize } from "@/lib/chess";
import Chessboard from "@/components/board/Chessboard";
import GameView from "@/components/game/GameView";
import PlayerBar from "@/components/game/PlayerBar";
import StatusPanel from "@/components/game/StatusPanel";
import MoveHistory from "@/components/game/MoveHistory";
import FenPanel from "@/components/game/FenPanel";
import GameOverModal from "@/components/game/GameOverModal";
import { useGameSounds } from "@/components/game/useGameSounds";
import Forfeit from "@/components/online/Forfeit";
import PixelButton from "@/components/ui/PixelButton";
import PixelIcon from "@/components/ui/PixelIcon";
import Panel from "@/components/ui/Panel";
import Blink from "@/components/ui/Blink";

type Props = {
  game: GameData;
  user: Jwt | null;
  token: string;
  setCurrentGame: Dispatch<SetStateAction<GameData | null>>;
  submitMove: (m: AppliedMove) => void;
  moveError: string | null;
  /** back to the game list */
  onClose: () => void;
  /** after forfeiting */
  onForfeited: () => void;
  /** "continue?" from the game over screen: back to the lobby */
  onContinue: () => void;
};

export default function OnlineGame({
  game,
  user,
  token,
  setCurrentGame,
  submitMove,
  moveError,
  onClose,
  onForfeited,
  onContinue,
}: Props) {
  const [dismissedFen, setDismissedFen] = useState<string | null>(null);

  const summary = summarize(game.fen, game.status);
  const mat = material(game.fen);

  const player: Color | null = !user
    ? null
    : user.user_id === game.white || user.user_name === game.white_username
      ? "white"
      : user.user_id === game.black || user.user_name === game.black_username
        ? "black"
        : null;
  const finished = summary.gameOver || game.is_active === false;
  const myTurn = !finished && !!player && summary.turn === player;

  useGameSounds(game.move_hist, summary, player);

  const flip = () =>
    setCurrentGame((prev) =>
      prev
        ? {
            ...prev,
            perspective: prev.perspective === "white" ? "black" : "white",
          }
        : prev,
    );

  const nameOf = (c: Color) =>
    c === "white" ? game.white_username : game.black_username;

  const bar = (color: Color) => (
    <PlayerBar
      name={nameOf(color)}
      tag={color === player ? "You" : undefined}
      color={color}
      toMove={!finished && summary.turn === color}
      captured={mat.capturedBy[color]}
      lead={color === "white" ? mat.balance : -mat.balance}
    />
  );

  const won = summary.winner !== null && summary.winner === player;

  return (
    <>
      <GameView
        heading={
          <h1 className="flex min-w-0 flex-wrap items-center gap-x-2 font-pixel text-px-xs uppercase sm:text-px-sm">
            <span className="truncate text-cyan">{game.white_username}</span>
            <span className="text-yellow">vs</span>
            <span className="truncate text-pink">{game.black_username}</span>
            <span className="ml-auto text-px-xs text-muted">
              Game #{game.id}
            </span>
          </h1>
        }
        top={bar(game.perspective === "white" ? "black" : "white")}
        bottom={bar(game.perspective)}
        board={
          <Chessboard
            fen={game.fen}
            states={game.states}
            perspective={game.perspective}
            lastMove={game.lastMove}
            movable={finished ? null : player}
            onMove={submitMove}
            ariaLabel="Online game board"
          />
        }
        side={
          <>
            <StatusPanel
              summary={summary}
              detail={
                moveError ? (
                  <span className="text-danger">{moveError}</span>
                ) : finished ? null : myTurn ? (
                  <span className="text-cyan">
                    Your move<Blink>_</Blink>
                  </span>
                ) : (
                  <span>Waiting for {nameOf(summary.turn)}...</span>
                )
              }
            />
            <Panel title="Controls">
              <div className="grid grid-cols-2 gap-2">
                <PixelButton onClick={flip} block>
                  <PixelIcon name="flip" className="h-3 w-3" /> Flip
                </PixelButton>
                <PixelButton onClick={onClose} variant="ghost" block>
                  Close
                </PixelButton>
              </div>
              {!finished && (
                <div className="mt-2">
                  <Forfeit
                    token={token}
                    gameId={game.id}
                    onForfeited={onForfeited}
                  />
                </div>
              )}
            </Panel>
            <MoveHistory moves={game.move_hist} fen={game.fen} />
            <FenPanel fen={game.fen} />
          </>
        }
      />
      <GameOverModal
        open={summary.gameOver && dismissedFen !== game.fen}
        result={
          summary.draw
            ? "Draw game"
            : player
              ? won
                ? "You win!"
                : "You lose"
              : `${nameOf(summary.winner ?? "white")} wins`
        }
        reason={summary.status}
        tone={summary.draw || !player ? "neutral" : won ? "win" : "lose"}
        continueLabel="Lobby"
        onContinue={onContinue}
        onClose={() => setDismissedFen(game.fen)}
      />
    </>
  );
}
