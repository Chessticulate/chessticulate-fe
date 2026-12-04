"use client";

import { useEffect, useState } from "react";
import { UserData } from "@/types";
import Panel from "@/components/ui/Panel";

type Props = {
  token: string;
};

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: string;
}) {
  return (
    <div className="flex flex-col items-center gap-2 border-2 border-line bg-bg px-2 py-4">
      <span className="font-pixel text-px-xs uppercase text-muted">
        {label}
      </span>
      <span className={`font-pixel text-px-lg sm:text-px-xl ${tone}`}>
        {value}
      </span>
    </div>
  );
}

export default function ProfileInfo({ token }: Props) {
  const [info, setInfo] = useState<UserData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      return;
    }
    (async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_CHESSTICULATE_API_URL}/users/self`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (!response.ok) {
          throw new Error(
            `response was not ok: ${response.status} ${response.statusText}`,
          );
        }

        const result = await response.json();

        setInfo({
          name: result.name,
          wins: result.wins,
          draws: result.draws,
          losses: result.losses,
        });
      } catch (error) {
        setError("failed to load profile information");
        console.error("There was a problem fetching user data:", error);
      }
    })();
  }, [token]);

  const played = info ? info.wins + info.draws + info.losses : 0;
  const pad = (n: number) => String(n).padStart(3, "0");

  return (
    <div className="mx-auto w-full max-w-2xl px-3 py-4 sm:px-4">
      <Panel title="Player data" accent="yellow" bodyClassName="p-4">
        {error ? (
          <p className="text-xl text-danger">Error: {error}</p>
        ) : !info ? (
          <p className="text-xl text-muted">Loading profile...</p>
        ) : (
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h1 className="font-pixel text-px-base uppercase text-pink glow-pink sm:text-px-lg">
                {info.name}
              </h1>
              <span className="font-pixel text-px-xs uppercase text-muted">
                Games played {pad(played)}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Stat label="Wins" value={pad(info.wins)} tone="text-success" />
              <Stat label="Draws" value={pad(info.draws)} tone="text-cyan" />
              <Stat
                label="Losses"
                value={pad(info.losses)}
                tone="text-danger"
              />
            </div>
            <p className="font-pixel text-px-xs uppercase text-yellow">
              Win rate{" "}
              {played ? `${Math.round((info.wins / played) * 100)}%` : "--"}
            </p>
          </div>
        )}
      </Panel>
    </div>
  );
}
