"use client";

import { useEffect, useState } from "react";
import { InitShallowpinkState, NavTab, ShallowpinkData } from "@/types";
import { decodeToken, useToken } from "@/lib/auth";
import { useOnlineData } from "@/components/online/useOnlineData";
import HomeScreen from "@/components/HomeScreen";
import LoginRequired from "@/components/LoginRequired";
import SandboxMode from "@/components/modes/SandboxMode";
import CpuMode from "@/components/modes/CpuMode";
import OnlineGame from "@/components/online/OnlineGame";
import ActiveGames from "@/components/online/ActiveGames";
import ChallengeBoard from "@/components/online/ChallengeBoard";
import CompletedGames from "@/components/online/CompletedGames";
import Invitations from "@/components/online/Invitations";
import ProfileInfo from "@/components/ProfileInfo";
import { NAV_ITEMS } from "@/components/layout/navItems";

type Props = {
  activeTab: NavTab;
  setActiveTab(t: NavTab): void;
};

async function fetchBook(): Promise<Uint8Array> {
  const res = await fetch("/books/Performance.bin");
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return new Uint8Array(await res.arrayBuffer());
}

export default function Dashboard({ activeTab, setActiveTab }: Props) {
  const token = useToken();
  const user = decodeToken(token);

  // opening book for the CPU: undefined = loading, null = unavailable
  const [book, setBook] = useState<Uint8Array | null | undefined>(undefined);

  // local game modes keep their state while switching tabs
  const [sandbox, setSandbox] = useState<ShallowpinkData>(
    InitShallowpinkState(),
  );
  const [shallowpink, setShallowpink] = useState<ShallowpinkData>(
    InitShallowpinkState(),
  );

  const online = useOnlineData(token);
  const { currentGame, setCurrentGame, gameTab, setGameTab } = online;

  useEffect(() => {
    let cancelled = false;

    fetchBook()
      .then((b) => {
        if (!cancelled) setBook(b);
      })
      .catch((e) => {
        console.error("Failed to load opening book:", e);
        // let the CPU play without a book rather than never moving
        if (!cancelled) setBook(null);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const needsAuth = NAV_ITEMS.find((n) => n.tab === activeTab)?.requiresAuth;
  if (needsAuth) {
    // unknown until hydrated
    if (token === undefined) return null;
    if (!token) {
      const title = NAV_ITEMS.find((n) => n.tab === activeTab)?.title ?? "";
      return <LoginRequired what={title.toLowerCase()} />;
    }
  }

  const closeGame = () => {
    setGameTab("active games");
    setCurrentGame(null);
  };

  switch (activeTab) {
    case "home":
      return (
        <HomeScreen
          loggedIn={token === undefined ? undefined : !!token}
          setActiveTab={setActiveTab}
        />
      );
    case "sandbox":
      return <SandboxMode game={sandbox} setGame={setSandbox} />;
    case "shallowpink":
      return (
        <CpuMode game={shallowpink} setGame={setShallowpink} book={book} />
      );
    case "profile":
      return <ProfileInfo token={token as string} />;
    case "challenges":
      return (
        <ChallengeBoard
          challenges={online.challenges}
          activeChallenge={online.activeChallenge}
          challengeSkip={online.challengeSkip}
          setActiveChallenge={online.setActiveChallenge}
          setCurrentGame={setCurrentGame}
          setActiveTab={setActiveTab}
          setGameTab={setGameTab}
          setChallengeSkip={online.setChallengeSkip}
        />
      );
    case "completed":
      return <CompletedGames games={online.completedGames} user={user} />;
    case "invitations":
      return (
        <Invitations
          received={online.recvdInvitations}
          sent={online.sentInvitations}
        />
      );
    case "active":
      if (gameTab === "play" && currentGame) {
        return (
          <OnlineGame
            game={currentGame}
            user={user}
            token={token as string}
            setCurrentGame={setCurrentGame}
            submitMove={online.submitMove}
            moveError={
              online.moveError?.gameId === currentGame.id
                ? online.moveError.message
                : null
            }
            onClose={closeGame}
            onForfeited={closeGame}
            onContinue={() => {
              closeGame();
              setActiveTab("challenges");
            }}
          />
        );
      }
      return (
        <div className="mx-auto w-full max-w-2xl px-3 py-4 sm:px-4">
          <ActiveGames
            games={online.activeGames}
            user={user}
            gameSkip={online.gameSkip}
            setCurrentGame={setCurrentGame}
            setGameTab={setGameTab}
            setGameSkip={online.setGameSkip}
          />
        </div>
      );
    default:
      return null;
  }
}
