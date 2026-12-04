import { ReactNode } from "react";
import { Color } from "@/types";
import PixelPiece from "@/components/board/PixelPiece";
import PixelIcon from "@/components/ui/PixelIcon";

type Props = {
  name: string;
  color: Color;
  /** small label, e.g. "1P", "CPU", "YOU" */
  tag?: string;
  toMove: boolean;
  /** pieces this player has captured (FEN letters of the victims) */
  captured: string[];
  /** material lead in pawns (only shown when > 0) */
  lead: number;
  extra?: ReactNode;
};

export default function PlayerBar({
  name,
  color,
  tag,
  toMove,
  captured,
  lead,
  extra,
}: Props) {
  return (
    <div
      className={`flex min-h-[2.75rem] items-center gap-2 border-2 px-2 py-1.5 transition-colors sm:gap-3 sm:px-3 ${
        toMove ? "border-yellow bg-surface-2" : "border-line bg-surface/80"
      }`}
    >
      <PixelIcon
        name="arrow"
        className={`h-2.5 w-2.5 shrink-0 text-yellow ${toMove ? "animate-blink" : "invisible"}`}
      />
      <span
        className={`h-4 w-4 shrink-0 border-2 border-bg shadow-[0_0_0_2px_rgb(var(--c-line))] ${
          color === "white" ? "bg-ink" : "bg-surface-2"
        }`}
        aria-hidden="true"
      />
      {tag && (
        <span className="shrink-0 font-pixel text-px-xs uppercase text-cyan">
          {tag}
        </span>
      )}
      <span className="min-w-0 truncate font-pixel text-px-xs uppercase text-ink sm:text-px-sm">
        {name}
        <span className="sr-only">
          {` plays ${color}`}
          {toMove ? ", to move" : ""}
        </span>
      </span>

      <div className="ml-auto flex min-w-0 items-center gap-2">
        {extra}
        <div
          className="flex min-w-0 items-center overflow-hidden"
          aria-label={
            captured.length ? `captured ${captured.length} pieces` : undefined
          }
        >
          {captured.map((p, i) => (
            <PixelPiece
              key={i}
              piece={p}
              className="-mr-1.5 h-4 w-4 shrink-0 sm:h-5 sm:w-5"
            />
          ))}
        </div>
        {lead > 0 && (
          <span className="shrink-0 font-pixel text-px-xs text-success">
            +{lead}
          </span>
        )}
      </div>
    </div>
  );
}
