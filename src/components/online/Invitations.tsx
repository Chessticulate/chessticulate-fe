import { InvitationData } from "@/types";
import Panel from "@/components/ui/Panel";
import EmptyState from "@/components/ui/EmptyState";

type Props = {
  received: InvitationData[];
  sent: InvitationData[];
};

function InvitationList({
  items,
  empty,
}: {
  items: InvitationData[];
  empty: string;
}) {
  if (items.length === 0) return <EmptyState>{empty}</EmptyState>;
  return (
    <ul className="flex flex-col gap-2">
      {items.map((inv) => (
        <li
          key={inv.id}
          className="flex items-center gap-3 border-2 border-line bg-surface px-3 py-2 text-xl"
        >
          <span className="truncate">{inv.white_username}</span>
          <span className="font-pixel text-px-xs text-pink">VS</span>
          <span className="truncate">{inv.black_username}</span>
        </li>
      ))}
    </ul>
  );
}

/** Read-only view of invitations (answering them isn't wired up yet). */
export default function Invitations({ received, sent }: Props) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-3 py-4 sm:px-4">
      <Panel title="Invites received" accent="pink">
        <InvitationList items={received} empty="No pending invitations." />
      </Panel>
      <Panel title="Invites sent">
        <InvitationList
          items={sent}
          empty="You haven't sent any invitations."
        />
      </Panel>
      <p className="text-center font-pixel text-px-xs uppercase text-muted">
        Accepting invites: coming soon
      </p>
    </div>
  );
}
