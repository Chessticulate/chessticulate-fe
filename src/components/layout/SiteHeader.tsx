"use client";

import Link from "next/link";
import { useState } from "react";
import { NavTab } from "@/types";
import { decodeToken, useToken } from "@/lib/auth";
import { sfx } from "@/lib/sound";
import LogoutButton from "@/components/LogoutButton";
import PixelIcon from "@/components/ui/PixelIcon";
import { pixelButtonClass } from "@/components/ui/PixelButton";
import SettingsToggles from "@/components/layout/SettingsToggles";
import { NAV_ITEMS } from "@/components/layout/navItems";

type NavProps = {
  activeTab: NavTab;
  setActiveTab(t: NavTab): void;
};

function AuthArea({ block = false }: { block?: boolean }) {
  const token = useToken();
  const user = decodeToken(token);

  // unknown until hydrated: render nothing to avoid a flash
  if (token === undefined) return null;

  if (!token) {
    return (
      <div className={`flex gap-2 ${block ? "flex-col" : "items-center"}`}>
        <Link href="/login" className={pixelButtonClass("ghost", "sm", block)}>
          Log in
        </Link>
        <Link
          href="/signup"
          className={pixelButtonClass("primary", "sm", block)}
        >
          Sign up
        </Link>
      </div>
    );
  }

  return (
    <div className={`flex gap-3 ${block ? "flex-col" : "items-center"}`}>
      {user && (
        <span className="truncate font-pixel text-px-xs uppercase text-yellow">
          1P&nbsp;<span className="text-ink">{user.user_name}</span>
        </span>
      )}
      <LogoutButton block={block} />
    </div>
  );
}

export default function SiteHeader({ nav }: { nav?: NavProps }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const selectTab = (tab: NavTab) => {
    sfx.blip();
    nav?.setActiveTab(tab);
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b-2 border-line bg-bg/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
        {nav && (
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center border-2 border-line text-ink hover:border-cyan hover:text-cyan lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <PixelIcon name={menuOpen ? "close" : "menu"} className="h-4 w-4" />
          </button>
        )}

        <Link
          href="/"
          className="group flex min-w-0 flex-col"
          onClick={() => nav?.setActiveTab("home")}
        >
          <span className="font-pixel text-px-sm uppercase tracking-tight text-pink glow-pink sm:text-px-lg">
            Chessticulate
          </span>
          <span className="hidden font-pixel text-[0.5rem] uppercase text-cyan sm:block">
            Say it witcha chess!
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-3">
          <SettingsToggles />
          <div className={nav ? "hidden lg:block" : "hidden sm:block"}>
            <AuthArea />
          </div>
        </div>
      </div>

      {nav && (
        <nav
          aria-label="Main"
          className="hidden border-t-2 border-line bg-surface/60 lg:block"
        >
          <ul className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 no-scrollbar">
            {NAV_ITEMS.map(({ tab, title }) => {
              const active = nav.activeTab === tab;
              return (
                <li key={tab}>
                  <button
                    type="button"
                    onClick={() => selectTab(tab)}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-2 whitespace-nowrap px-3 py-3 font-pixel text-px-xs uppercase transition-colors ${
                      active
                        ? "text-yellow glow-yellow"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    <PixelIcon
                      name="arrow"
                      className={`h-2 w-2 ${active ? "animate-blink" : "invisible"}`}
                    />
                    {title}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      {nav && menuOpen && (
        <div
          id="mobile-menu"
          className="absolute inset-x-0 top-full border-b-2 border-pink bg-bg shadow-glow-pink lg:hidden"
        >
          <nav aria-label="Main" className="mx-auto max-w-7xl px-4 py-3">
            <p className="mb-2 font-pixel text-px-xs uppercase text-cyan">
              Select mode
            </p>
            <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              {NAV_ITEMS.map(({ tab, title }) => {
                const active = nav.activeTab === tab;
                return (
                  <li key={tab}>
                    <button
                      type="button"
                      onClick={() => selectTab(tab)}
                      aria-current={active ? "page" : undefined}
                      className={`flex w-full items-center gap-3 px-2 py-3 text-left font-pixel text-px-sm uppercase ${
                        active
                          ? "bg-surface-2 text-yellow"
                          : "text-ink hover:bg-surface"
                      }`}
                    >
                      <PixelIcon
                        name="arrow"
                        className={`h-2.5 w-2.5 ${active ? "" : "invisible"}`}
                      />
                      {title}
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="mt-3 border-t-2 border-line pt-3">
              <AuthArea block />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
