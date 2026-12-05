"use client";

import Link from "next/link";
import { KeyboardEvent, useRef } from "react";
import { NavTab } from "@/types";
import { sfx } from "@/lib/sound";
import PixelPiece from "@/components/board/PixelPiece";
import PixelIcon from "@/components/ui/PixelIcon";
import Blink from "@/components/ui/Blink";

type Props = {
  loggedIn: boolean | undefined;
  setActiveTab(t: NavTab): void;
};

type MenuEntry = {
  label: string;
  sub: string;
} & ({ tab: NavTab } | { href: string });

const PARADE = ["R", "N", "B", "Q", "K", "B", "N", "R"];

export default function HomeScreen({ loggedIn, setActiveTab }: Props) {
  const listRef = useRef<HTMLUListElement>(null);

  const entries: MenuEntry[] = [
    { label: "1 Player", sub: "vs Shallowpink CPU", tab: "shallowpink" },
    {
      label: "2 Player",
      sub: loggedIn ? "Online lobby" : "Online (sign up to play)",
      ...(loggedIn ? { tab: "challenges" as NavTab } : { href: "/signup" }),
    },
    { label: "Free play", sub: "Sandbox / hot seat", tab: "sandbox" },
  ];

  // arrow keys move through the menu like a cabinet joystick
  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const items = Array.from(
      listRef.current?.querySelectorAll<HTMLElement>("[data-menu-item]") ?? [],
    );
    const i = items.indexOf(document.activeElement as HTMLElement);
    const next =
      e.key === "ArrowDown"
        ? (i + 1) % items.length
        : (i - 1 + items.length) % items.length;
    e.preventDefault();
    sfx.select();
    items[next]?.focus();
  };

  const itemClass =
    "group flex w-full items-center gap-4 border-2 border-transparent px-4 py-3 text-left transition-colors hover:border-pink hover:bg-surface focus-visible:border-cyan focus-visible:bg-surface focus-visible:outline-none";

  const itemBody = (e: MenuEntry) => (
    <>
      <PixelIcon
        name="arrow"
        className="h-3 w-3 shrink-0 text-yellow opacity-0 group-hover:animate-blink group-hover:opacity-100 group-focus-visible:animate-blink group-focus-visible:opacity-100"
      />
      <span className="flex flex-col gap-1">
        <span className="font-pixel text-px-sm uppercase text-ink sm:text-px-base">
          {e.label}
        </span>
        <span className="text-xl text-muted">{e.sub}</span>
      </span>
    </>
  );

  return (
    <div className="mx-auto flex min-h-[calc(100svh-5rem)] w-full max-w-3xl xl:min-h-svh flex-col items-center justify-center gap-8 px-4 py-10 text-center">
      <div
        className="grid grid-cols-8 border-2 border-surface-2 shadow-[0_0_0_2px_rgb(var(--c-pink)/0.7),0_0_18px_rgb(var(--c-pink)/0.3)]"
        aria-hidden="true"
      >
        {PARADE.map((p, i) => (
          <span
            key={i}
            className={`p-0.5 ${i % 2 ? "bg-sq-dark" : "bg-sq-light"}`}
          >
            <PixelPiece
              piece={i % 2 ? p.toLowerCase() : p}
              className="h-8 w-8 sm:h-11 sm:w-11"
            />
          </span>
        ))}
      </div>

      <div>
        <h1 className="font-pixel text-[1.4rem] uppercase leading-tight text-pink glow-pink sm:text-[2.6rem]">
          Chess
          <br className="sm:hidden" />
          ticulate
        </h1>
        <p className="mt-4 font-pixel text-px-xs uppercase text-cyan glow-cyan sm:text-px-sm">
          Say it witcha chess!
        </p>
      </div>

      <p className="font-pixel text-px-sm uppercase text-yellow glow-yellow sm:text-px-base">
        <Blink>{loggedIn ? "Press start" : "Insert coin"}</Blink>
      </p>

      <nav aria-label="Game modes" className="w-full max-w-md">
        <ul
          ref={listRef}
          onKeyDown={onKeyDown}
          className="flex flex-col gap-2 border-2 border-line bg-bg/70 p-2 shadow-pixel"
        >
          {entries.map((e) => (
            <li key={e.label}>
              {"tab" in e ? (
                <button
                  type="button"
                  data-menu-item
                  className={itemClass}
                  onClick={() => {
                    sfx.blip();
                    setActiveTab(e.tab);
                  }}
                >
                  {itemBody(e)}
                </button>
              ) : (
                <Link href={e.href} data-menu-item className={itemClass}>
                  {itemBody(e)}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex w-full max-w-md justify-between font-pixel text-px-xs uppercase text-muted">
        <span>
          {loggedIn ? (
            <>
              <span className="text-success">1P</span> ready
            </>
          ) : (
            <>
              Credit <span className="text-ink">00</span>
            </>
          )}
        </span>
        <span>
          Players <span className="text-ink">1-2</span>
        </span>
      </div>
    </div>
  );
}
