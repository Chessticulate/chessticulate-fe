"use client";

import { Color, GameData, GameTab, Jwt } from "@/types";
import { sfx } from "@/lib/sound";
import PixelIcon from "@/components/ui/PixelIcon";

type Props = {
  game: GameData;
  user: Jwt | null;
  /** omit to render a read-only row (e.g. completed games) */
  setGame?: React.Dispatch<React.SetStateAction<GameData | null>>;
  setGameTab?(t: GameTab): void;
};

function Side({
  name,
  color,
  you,
}: {
  name: string;
  color: Color;
  you: boolean;
}) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span
        className={`h-3 w-3 shrink-0 border-2 border-bg shadow-[0_0_0_2px_rgb(var(--c-line))] ${
          color === "white" ? "bg-ink" : "bg-surface-2"
        }`}
        aria-hidden="true"
      />
      <span className={`truncate ${you ? "text-yellow" : "text-ink"}`}>
        {name}
      </span>
    </span>
  );
}

export default function GameRow({ game, user, setGame, setGameTab }: Props) {
  const { white, black, white_username, black_username, winner, whomst } = game;

  const isWhite = user
    ? user.user_name === white_username || user.user_id === white
    : false;
  const perspective: Color = isWhite ? "white" : "black";
  const yourTurn =
    !!user && whomst === user.user_id && game.is_active !== false;

  let winnerName;
  if (winner) {
    winnerName = winner === white ? white_username : black_username;
  }
  const outcome = winner
    ? user && winner === user.user_id
      ? { text: "Won", cls: "text-success" }
      : { text: "Lost", cls: "text-danger" }
    : null;

  const content = (
    <>
      <span className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
        <Side name={white_username} color="white" you={isWhite} />
        <span className="font-pixel text-px-xs text-pink">VS</span>
        <Side name={black_username} color="black" you={!isWhite && !!user} />
      </span>
      <span className="flex shrink-0 items-center gap-2 font-pixel text-px-xs uppercase">
        {setGame && yourTurn && (
          <span className="animate-blink text-yellow">Your turn</span>
        )}
        {setGame && !yourTurn && <span className="text-muted">Waiting</span>}
        {!setGame &&
          (outcome ? (
            <span className={outcome.cls} title={`Winner: ${winnerName}`}>
              {outcome.text}
            </span>
          ) : (
            <span className="text-cyan">{game.result ?? "Draw"}</span>
          ))}
        {setGame && (
          <PixelIcon name="arrow" className="h-2.5 w-2.5 text-pink" />
        )}
      </span>
    </>
  );

  const rowClass =
    "flex w-full items-center gap-3 border-2 border-line bg-surface px-3 py-3 text-left text-xl";

  if (!setGame || !setGameTab) {
    return <div className={rowClass}>{content}</div>;
  }

  const handleSelect = () => {
    sfx.blip();
    setGame(() => ({
      ...game,
      perspective,
    }));
    setGameTab("play");
  };

  return (
    <button
      type="button"
      className={`${rowClass} transition-colors hover:border-pink hover:bg-surface-2 focus-visible:border-cyan`}
      onClick={handleSelect}
      aria-label={`Open game ${white_username} versus ${black_username}${yourTurn ? ", your turn" : ""}`}
    >
      {content}
    </button>
  );
}
