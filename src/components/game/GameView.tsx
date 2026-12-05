import { ReactNode } from "react";

type Props = {
  board: ReactNode;
  top: ReactNode;
  bottom: ReactNode;
  side: ReactNode;
  /** optional heading above the board, e.g. "PLAYER 1 VS SHALLOWPINK" */
  heading?: ReactNode;
};

/** Board column (player bars + board) and a side column that stacks below on small screens. */
export default function GameView({ board, top, bottom, side, heading }: Props) {
  return (
    <div className="mx-auto grid w-full max-w-7xl gap-4 px-3 py-4 sm:px-4 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="mx-auto flex w-full max-w-[min(100%,max(20rem,calc(100svh-15rem)))] flex-col gap-2 lg:max-w-[calc(100svh-18rem)] xl:max-w-[calc(100svh-11rem)]">
        {heading}
        {top}
        {board}
        {bottom}
      </div>
      <aside className="flex min-w-0 flex-col gap-3">{side}</aside>
    </div>
  );
}
