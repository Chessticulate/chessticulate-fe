import { ReactNode } from "react";

type Props = {
  board: ReactNode;
  top: ReactNode;
  bottom: ReactNode;
  side: ReactNode;
  /** optional heading above the board, e.g. "PLAYER 1 VS SHALLOWPINK" */
  heading?: ReactNode;
};

/**
 * Board column (player bars + board) and a side column that stacks below on
 * small screens. On wide screens the side column lines up with the board
 * column: its top with the top player bar and its bottom with the bottom one
 * (the heading sits in its own row above both). The side column never makes the
 * row taller; its contents scroll if they don't fit.
 */
export default function GameView({ board, top, bottom, side, heading }: Props) {
  const boardWidth =
    "mx-auto w-full max-w-[min(100%,max(20rem,calc(100svh-15rem)))] lg:max-w-[calc(100svh-18rem)] xl:max-w-[calc(100svh-11rem)]";
  return (
    <div className="mx-auto grid w-full max-w-7xl gap-x-4 gap-y-2 px-3 py-4 sm:px-4 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
      {heading && (
        <div className={`${boardWidth} lg:col-start-1`}>{heading}</div>
      )}
      <div className={`${boardWidth} flex flex-col gap-2 lg:col-start-1`}>
        {top}
        {board}
        {bottom}
      </div>
      <aside
        className={`relative mt-2 min-w-0 lg:col-start-2 lg:mt-0 ${heading ? "lg:row-start-2" : "lg:row-start-1"}`}
      >
        <div className="flex flex-col gap-3 lg:absolute lg:inset-0 lg:overflow-y-auto">
          {side}
        </div>
      </aside>
    </div>
  );
}
