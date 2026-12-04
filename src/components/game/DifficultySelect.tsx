"use client";

import { Difficulty } from "@/types";
import { sfx } from "@/lib/sound";
import Panel from "@/components/ui/Panel";

export const DIFFICULTIES: {
  level: Difficulty;
  stage: string;
  name: string;
}[] = [
  { level: "easy", stage: "1", name: "Easy" },
  { level: "medium", stage: "2", name: "Medium" },
  { level: "hard", stage: "3", name: "Hard" },
  { level: "max", stage: "4", name: "Max" },
];

export function difficultyInfo(level: Difficulty) {
  return DIFFICULTIES.find((d) => d.level === level) ?? DIFFICULTIES[1];
}

type Props = {
  value: Difficulty;
  onChange: (d: Difficulty) => void;
};

export default function DifficultySelect({ value, onChange }: Props) {
  return (
    <Panel title="Stage select" accent="pink">
      <div
        role="radiogroup"
        aria-label="CPU difficulty"
        className="grid grid-cols-4 gap-2"
      >
        {DIFFICULTIES.map((d) => {
          const active = d.level === value;
          return (
            <button
              key={d.level}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => {
                sfx.blip();
                onChange(d.level);
              }}
              className={`flex flex-col items-center gap-1.5 border-2 px-1 py-2 font-pixel uppercase transition-colors ${
                active
                  ? "border-pink bg-pink/15 text-pink shadow-glow-pink"
                  : "border-line text-muted hover:border-ink hover:text-ink"
              }`}
            >
              <span className="text-px-xs">Lv</span>
              <span className="text-px-lg">{d.stage}</span>
              <span className="text-[0.5rem]">{d.name}</span>
            </button>
          );
        })}
      </div>
    </Panel>
  );
}
