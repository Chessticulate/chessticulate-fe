"use client";

import Link from "next/link";
import { NavTab } from "@/types";
import { sfx } from "@/lib/sound";
import PixelIcon from "@/components/ui/PixelIcon";
import AuthArea from "@/components/layout/AuthArea";
import SettingsToggles from "@/components/layout/SettingsToggles";
import { NAV_ITEMS } from "@/components/layout/navItems";

type Props = {
  activeTab: NavTab;
  setActiveTab(t: NavTab): void;
};

/**
 * Left sidebar used on wide screens (xl+) in place of the top header, so the
 * board can use the full viewport height. Smaller screens keep SiteHeader.
 */
export default function SideNav({ activeTab, setActiveTab }: Props) {
  const selectTab = (tab: NavTab) => {
    sfx.blip();
    setActiveTab(tab);
  };

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-56 flex-col border-r-2 border-line bg-bg/95 backdrop-blur-sm xl:flex">
      <Link
        href="/"
        className="flex flex-col gap-1 border-b-2 border-line px-4 py-4"
        onClick={() => setActiveTab("home")}
      >
        <span className="font-pixel text-px-sm uppercase tracking-tight text-pink glow-pink">
          Chessticulate
        </span>
        <span className="font-pixel text-[0.5rem] uppercase text-cyan">
          Say it witcha chess!
        </span>
      </Link>

      <nav aria-label="Main" className="flex-1 overflow-y-auto py-3">
        <p className="mb-1 px-4 font-pixel text-[0.5rem] uppercase text-muted">
          Select mode
        </p>
        <ul className="flex flex-col">
          {NAV_ITEMS.map(({ tab, title }) => {
            const active = activeTab === tab;
            return (
              <li key={tab}>
                <button
                  type="button"
                  onClick={() => selectTab(tab)}
                  aria-current={active ? "page" : undefined}
                  className={`flex w-full items-center gap-2 px-4 py-3 text-left font-pixel text-px-xs uppercase transition-colors ${
                    active
                      ? "bg-surface-2 text-yellow glow-yellow"
                      : "text-muted hover:bg-surface hover:text-ink"
                  }`}
                >
                  <PixelIcon
                    name="arrow"
                    className={`h-2 w-2 shrink-0 ${active ? "animate-blink" : "invisible"}`}
                  />
                  {title}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="flex flex-col gap-3 border-t-2 border-line px-4 py-4">
        <SettingsToggles />
        <AuthArea block />
      </div>
    </aside>
  );
}
