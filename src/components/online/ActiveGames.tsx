"use client";

import GameRow from "@/components/online/GameRow";
import { GameData, GameTab, Jwt } from "@/types";
import Panel from "@/components/ui/Panel";
import Pager from "@/components/ui/Pager";
import EmptyState from "@/components/ui/EmptyState";

type Props = {
  games: GameData[] | null;
  user: Jwt | null;
  gameSkip: number;
  setCurrentGame: React.Dispatch<React.SetStateAction<GameData | null>>;
  setGameTab(t: GameTab): void;
  setGameSkip: React.Dispatch<React.SetStateAction<number>>;
};

const PAGE_SIZE = 5;

export default function ActiveGames({
  games,
  user,
  gameSkip,
  setCurrentGame,
  setGameTab,
  setGameSkip,
}: Props) {
  const pageItems = (games ?? []).slice(0, PAGE_SIZE);

  const prevPage = () => setGameSkip((p) => Math.max(0, p - PAGE_SIZE));
  const nextPage = () => setGameSkip((p) => p + PAGE_SIZE);
  const canNext = (games?.length ?? 0) === PAGE_SIZE;

  return (
    <Panel
      title="My games // in progress"
      bodyClassName="flex flex-col gap-3 p-3"
    >
      {games === null ? (
        <EmptyState>Loading...</EmptyState>
      ) : pageItems.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {pageItems.map((game) => (
            <li key={game.id}>
              <GameRow
                game={game}
                user={user}
                setGame={setCurrentGame}
                setGameTab={setGameTab}
              />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState>
          {gameSkip > 0
            ? "No more games."
            : "No games in progress. Hit the lobby to find a match!"}
        </EmptyState>
      )}
      <Pager
        page={gameSkip / PAGE_SIZE + 1}
        canPrev={gameSkip > 0}
        canNext={canNext}
        onPrev={prevPage}
        onNext={nextPage}
      />
    </Panel>
  );
}
