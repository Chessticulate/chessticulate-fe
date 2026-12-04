"use client";

import Challenge from "@/components/online/ChallengeRow";
import ChallengeButton from "@/components/online/ChallengeButton";
import Panel from "@/components/ui/Panel";
import Pager from "@/components/ui/Pager";
import EmptyState from "@/components/ui/EmptyState";
import { ChallengeData, GameData, GameTab, NavTab, Jwt } from "@/types";
import { getCookie } from "cookies-next";
import { useEffect } from "react";
import { jwtDecode } from "jwt-decode";

type Props = {
  challenges: ChallengeData[] | null;
  activeChallenge: ChallengeData | null;
  challengeSkip: number;
  setActiveChallenge(c: ChallengeData | null): void;
  setCurrentGame: React.Dispatch<React.SetStateAction<GameData | null>>;
  setGameTab(t: GameTab): void;
  setActiveTab(t: NavTab): void;
  setChallengeSkip: React.Dispatch<React.SetStateAction<number>>;
};

const PAGE_SIZE = 5;

export default function ChallengeBoard({
  challenges,
  activeChallenge,
  challengeSkip,
  setActiveChallenge,
  setCurrentGame,
  setGameTab,
  setActiveTab,
  setChallengeSkip,
}: Props) {
  const token = getCookie("token") as string;

  const challengeList: ChallengeData[] = (() => {
    const base = challenges ?? [];
    if (!activeChallenge) return base.slice(0, PAGE_SIZE);

    // remove duplicate if active challenge exists in challenges
    const withoutActive = base.filter((c) => c.id !== activeChallenge.id);

    return [activeChallenge, ...withoutActive].slice(0, PAGE_SIZE);
  })();

  const prevPage = () => setChallengeSkip((p) => Math.max(0, p - PAGE_SIZE));
  const nextPage = () => setChallengeSkip((p) => p + PAGE_SIZE);

  const canNext = (challenges?.length ?? 0) === PAGE_SIZE;

  useEffect(() => {
    if (!token) {
      return;
    }
    (async () => {
      const decodedToken = jwtDecode<Jwt>(token);
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_CHESSTICULATE_API_URL}/challenges?requester_id=${decodedToken.user_id}`,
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

        const challenge = result[0] ?? null;
        setActiveChallenge(challenge);
      } catch (error) {
        console.error("there was a problem fetching active games:", error);
      }
    })();
  }, [token, setActiveChallenge]);

  const isOwn = (c: ChallengeData) => activeChallenge?.id === c.id;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-3 py-4 sm:px-4">
      <div className="text-center">
        <h1 className="font-pixel text-px-base uppercase text-pink glow-pink sm:text-px-lg">
          Online lobby
        </h1>
        <p className="mt-2 text-xl text-muted">
          Pick a challenger, or post your own and wait for a rival.
        </p>
      </div>

      <ChallengeButton
        activeChallenge={activeChallenge}
        setActiveChallenge={setActiveChallenge}
      />

      <Panel title="Open challenges" bodyClassName="flex flex-col gap-3 p-3">
        {challenges && challenges.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {challengeList.map((challenge) => (
              <li key={challenge.id}>
                <Challenge
                  challenge={challenge}
                  own={isOwn(challenge)}
                  setGame={setCurrentGame}
                  setActiveTab={setActiveTab}
                  setGameTab={setGameTab}
                />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState>No open challenges. Be the first!</EmptyState>
        )}
        <Pager
          page={challengeSkip / PAGE_SIZE + 1}
          canPrev={challengeSkip > 0}
          canNext={canNext}
          onPrev={prevPage}
          onNext={nextPage}
        />
      </Panel>
    </div>
  );
}
