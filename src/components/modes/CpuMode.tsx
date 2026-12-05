"use client";

import { Dispatch, SetStateAction, useEffect, useState } from "react";
import {
  Color,
  Difficulty,
  InitShallowpinkState,
  ShallowpinkData,
} from "@/types";
import { AppliedMove, applyMove, material, summarize } from "@/lib/chess";
import { usePersistentSetting, SETTINGS } from "@/lib/storage";
import Chessboard from "@/components/board/Chessboard";
import GameView from "@/components/game/GameView";
import PlayerBar from "@/components/game/PlayerBar";
import StatusPanel from "@/components/game/StatusPanel";
import MoveHistory from "@/components/game/MoveHistory";
import FenPanel from "@/components/game/FenPanel";
import GameOverModal from "@/components/game/GameOverModal";
import DifficultySelect, {
  difficultyInfo,
} from "@/components/game/DifficultySelect";
import SideSelect from "@/components/game/SideSelect";
import { useGameSounds } from "@/components/game/useGameSounds";
import PixelButton from "@/components/ui/PixelButton";
import PixelIcon from "@/components/ui/PixelIcon";
import Panel from "@/components/ui/Panel";
import Blink from "@/components/ui/Blink";
import { prewarmEngine, requestMove, SearchInfo } from "@/lib/engineWorker";

const LEVELS = ["easy", "medium", "hard", "max"] as const;

// Book moves and easy searches come back almost instantly, which feels abrupt.
// Hold the CPU's move until at least this long after it started thinking
// (a little random spread so it feels less mechanical).
const MIN_THINK_MS = 500;
const THINK_JITTER_MS = 400;

// The engine runs in a long-lived web worker; see src/lib/engineWorker.ts.

type Props = {
  game: ShallowpinkData;
  setGame: Dispatch<SetStateAction<ShallowpinkData>>;
  /** opening book; undefined while loading, null if it failed to load */
  book: Uint8Array | null | undefined;
};

// score/mate come from the engine (the CPU's point of view); show them from white's
function formatInfo(info: SearchInfo, cpu: Color) {
  if (info.book) return "book move";
  const parts: string[] = [];
  if (info.depth !== undefined) parts.push(`depth ${info.depth}`);
  if (info.nodes !== undefined)
    parts.push(
      info.nodes >= 1000
        ? `${(info.nodes / 1000).toFixed(info.nodes >= 100000 ? 0 : 1)}k nodes`
        : `${info.nodes} nodes`,
    );
  const sign = cpu === "white" ? 1 : -1;
  if (info.mate !== undefined && info.mate !== null) {
    const m = info.mate * sign;
    parts.push(`mate ${m > 0 ? "+" : "-"}${Math.abs(m)}`);
  } else if (info.score !== undefined) {
    const s = info.score * sign;
    parts.push(`eval ${s > 0 ? "+" : ""}${(s / 100).toFixed(2)}`);
  }
  if (info.timeMs !== undefined)
    parts.push(`${(info.timeMs / 1000).toFixed(1)}s`);
  return parts.join(" / ");
}

export default function CpuMode({ game, setGame, book }: Props) {
  const [difficulty, setDifficulty] = usePersistentSetting<Difficulty>(
    SETTINGS.difficulty,
    "medium",
    LEVELS,
  );
  const summary = summarize(game.fen, game.status);
  const mat = material(game.fen);
  const player = game.currentTeam;
  const cpu: Color = player === "white" ? "black" : "white";

  // per-position search state (keyed by FEN so a new position starts clean)
  const [search, setSearch] = useState<{
    fen: string;
    info?: SearchInfo;
    error?: string;
  } | null>(null);
  const [retry, setRetry] = useState(0);
  const [dismissedFen, setDismissedFen] = useState<string | null>(null);

  const bookReady = book !== undefined;
  const cpuTurn = !summary.gameOver && summary.turn === cpu;
  const currentSearch = search && search.fen === game.fen ? search : null;
  const thinking = cpuTurn && bookReady && !currentSearch?.error;

  useGameSounds(game.move_hist, summary, player);

  // start the engine worker early so it's warmed up by the CPU's first move
  useEffect(() => prewarmEngine(), []);

  // ask the worker for a move whenever it's the CPU's turn
  const { fen, states } = game;
  useEffect(() => {
    if (!cpuTurn || !bookReady) return;

    const started = performance.now();
    const minThink = MIN_THINK_MS + Math.random() * THINK_JITTER_MS;
    let delayTimer: ReturnType<typeof setTimeout> | undefined;

    const cancel = requestMove({
      fen,
      states,
      book,
      level: difficulty,
      onInfo: (info) => setSearch({ fen, info }),
      onError: (error) => {
        console.error("shallowpink worker error:", error);
        setSearch({ fen, error });
      },
      onMove: (move, info) => {
        const result = applyMove(fen, states, move);
        if (!result) {
          console.error(`shallowpink gave us a bad move: ${move}`);
          setSearch({ fen, error: `bad move ${move}` });
          return;
        }
        if (info) setSearch({ fen, info });
        const play = () =>
          setGame((prev) =>
            // ignore stale replies (board was reset / position changed meanwhile)
            prev.fen !== fen
              ? prev
              : {
                  ...prev,
                  fen: result.fen,
                  states: result.states,
                  status: result.status,
                  move_hist: [...prev.move_hist, result.san],
                  lastMove: result.lastMove,
                },
          );
        const wait = minThink - (performance.now() - started);
        if (wait > 0) delayTimer = setTimeout(play, wait);
        else play();
      },
    });

    return () => {
      cancel();
      if (delayTimer !== undefined) clearTimeout(delayTimer);
    };
  }, [cpuTurn, bookReady, fen, states, book, difficulty, setGame, retry]);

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
      currentTeam: prev.currentTeam,
    }));

  const flip = () =>
    setGame((prev) => ({
      ...prev,
      perspective: prev.perspective === "white" ? "black" : "white",
    }));

  const chooseSide = (c: Color) =>
    setGame((prev) => ({ ...prev, currentTeam: c, perspective: c }));

  const loadFen = (newFen: string) =>
    setGame((prev) => ({
      ...InitShallowpinkState(),
      perspective: prev.perspective,
      currentTeam: prev.currentTeam,
      fen: newFen,
    }));

  const level = difficultyInfo(difficulty);

  const bar = (color: Color) =>
    color === player ? (
      <PlayerBar
        name="Player 1"
        tag="1P"
        color={color}
        toMove={!summary.gameOver && summary.turn === color}
        captured={mat.capturedBy[color]}
        lead={color === "white" ? mat.balance : -mat.balance}
      />
    ) : (
      <PlayerBar
        name="Shallowpink"
        tag={`CPU L${level.stage}`}
        color={color}
        toMove={!summary.gameOver && summary.turn === color}
        captured={mat.capturedBy[color]}
        lead={color === "white" ? mat.balance : -mat.balance}
        extra={
          thinking ? (
            <span className="font-pixel text-px-xs text-pink">
              <Blink>...</Blink>
            </span>
          ) : undefined
        }
      />
    );

  let detail: React.ReactNode = null;
  if (currentSearch?.error) {
    detail = (
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-danger">CPU error: {currentSearch.error}</span>
        <PixelButton
          size="sm"
          onClick={() => {
            setSearch(null);
            setRetry((n) => n + 1);
          }}
        >
          Retry
        </PixelButton>
      </div>
    );
  } else if (cpuTurn && !bookReady) {
    detail = <span>Loading opening book...</span>;
  } else if (thinking) {
    detail = (
      <span className="text-pink">
        CPU thinking<Blink>_</Blink>
        {currentSearch?.info && (
          <span className="ml-2 text-muted">
            {formatInfo(currentSearch.info, cpu)}
          </span>
        )}
      </span>
    );
  } else if (!summary.gameOver) {
    detail = <span className="text-cyan">Your move, player 1</span>;
  }

  const won = summary.winner === player;

  return (
    <>
      <GameView
        heading={
          <h1 className="font-pixel text-px-xs uppercase sm:text-px-sm">
            <span className="text-cyan glow-cyan">Player 1</span>
            <span className="mx-2 text-yellow">vs</span>
            <span className="text-pink glow-pink">Shallowpink</span>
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
            movable={player}
            onMove={onMove}
            ariaLabel="Board versus Shallowpink"
          />
        }
        side={
          <>
            <StatusPanel summary={summary} detail={detail} />
            <DifficultySelect value={difficulty} onChange={setDifficulty} />
            <Panel title="Controls">
              <SideSelect value={player} onChange={chooseSide} />
              <div className="mt-2 grid grid-cols-2 gap-2">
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
        result={summary.draw ? "Draw game" : won ? "You win!" : "You lose"}
        reason={summary.status}
        tone={summary.draw ? "neutral" : won ? "win" : "lose"}
        continueLabel="Yes"
        onContinue={reset}
        onClose={() => setDismissedFen(game.fen)}
      />
    </>
  );
}
