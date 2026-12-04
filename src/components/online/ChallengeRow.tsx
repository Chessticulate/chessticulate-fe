"use client";

import { GameData, GameTab, ChallengeData, NavTab } from "@/types";
import { getCookie } from "cookies-next";
import { sfx } from "@/lib/sound";
import Blink from "@/components/ui/Blink";
import PixelIcon from "@/components/ui/PixelIcon";

type Props = {
  challenge: ChallengeData;
  /** the user's own open challenge: shown as waiting, can't be accepted */
  own?: boolean;
  setGame: React.Dispatch<React.SetStateAction<GameData | null>>;
  setGameTab(t: GameTab): void;
  setActiveTab(t: NavTab): void;
};

export default function Challenge({
  challenge,
  own = false,
  setGame,
  setActiveTab,
  setGameTab,
}: Props) {
  const token = getCookie("token") as string;

  const username = challenge.requester_username;

  // challenges can only be accepted by oppenent or canceled by creator
  const acceptChallenge = async () => {
    let result;
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_CHESSTICULATE_API_URL}/challenges/${challenge.id}/accept`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }

      result = await response.json();

      const resp = await fetch(
        `${process.env.NEXT_PUBLIC_CHESSTICULATE_API_URL}/games?game_id=${result["game_id"]}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      const res = await resp.json();
      const game = res[0];

      setGame(() => {
        const perspective =
          username === game.white_username ? "black" : "white";
        const mode = "pvp";
        return {
          ...game,
          mode,
          perspective,
        };
      });
      setActiveTab("active");
      setGameTab("play");
    } catch (error) {
      console.error("There was a problem with the fetch operation:", error);
    }
  };

  const base =
    "flex w-full items-center justify-between gap-3 border-2 px-3 py-3 text-left text-xl";

  if (own) {
    return (
      <div className={`${base} border-yellow/70 bg-surface-2`}>
        <span className="truncate text-yellow">{username} (you)</span>
        <span className="shrink-0 font-pixel text-px-xs uppercase text-muted">
          Waiting<Blink>...</Blink>
        </span>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        sfx.blip();
        acceptChallenge();
      }}
      className={`${base} border-line bg-surface transition-colors hover:border-pink hover:bg-surface-2`}
      aria-label={`Accept challenge from ${username}`}
    >
      <span className="flex min-w-0 items-center gap-3">
        <span className="font-pixel text-px-xs text-pink">2P</span>
        <span className="truncate">{username}</span>
      </span>
      <span className="flex shrink-0 items-center gap-2 font-pixel text-px-xs uppercase text-cyan">
        Fight! <PixelIcon name="arrow" className="h-2.5 w-2.5" />
      </span>
    </button>
  );
}
