import { GameData, Jwt } from "@/types";
import GameRow from "@/components/online/GameRow";
import Panel from "@/components/ui/Panel";
import EmptyState from "@/components/ui/EmptyState";

type Props = {
  games: GameData[] | null;
  user: Jwt | null;
};

export default function CompletedGames({ games, user }: Props) {
  return (
    <div className="mx-auto w-full max-w-2xl px-3 py-4 sm:px-4">
      <Panel
        title="History // finished games"
        accent="yellow"
        bodyClassName="p-3"
      >
        {games === null ? (
          <EmptyState>Loading...</EmptyState>
        ) : games.length === 0 ? (
          <EmptyState>No finished games yet.</EmptyState>
        ) : (
          <ul className="flex flex-col gap-2">
            {games.map((g) => (
              <li key={g.id}>
                <GameRow game={g} user={user} />
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
