"use client";

import { Color } from "@/types";
import { sfx } from "@/lib/sound";

type Props = {
  value: Color;
  onChange: (c: Color) => void;
};

/** "Play as white / black" switch for the vs-CPU mode. */
export default function SideSelect({ value, onChange }: Props) {
  return (
    <div
      role="radiogroup"
      aria-label="Play as"
      className="grid grid-cols-2 gap-2"
    >
      {(["white", "black"] as Color[]).map((c) => {
        const active = c === value;
        return (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => {
              sfx.blip();
              onChange(c);
            }}
            className={`flex items-center justify-center gap-2 border-2 px-2 py-2.5 font-pixel text-px-xs uppercase transition-colors ${
              active
                ? "border-cyan bg-cyan/15 text-cyan"
                : "border-line text-muted hover:border-ink hover:text-ink"
            }`}
          >
            <span
              className={`h-3 w-3 border-2 border-bg shadow-[0_0_0_2px_rgb(var(--c-line))] ${
                c === "white" ? "bg-ink" : "bg-surface-2"
              }`}
              aria-hidden="true"
            />
            Play {c}
          </button>
        );
      })}
    </div>
  );
}
