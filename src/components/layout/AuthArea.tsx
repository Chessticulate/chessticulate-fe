"use client";

import Link from "next/link";
import { decodeToken, useToken } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";
import { pixelButtonClass } from "@/components/ui/PixelButton";

/** Log in / sign up buttons, or the signed-in user and a logout button. */
export default function AuthArea({ block = false }: { block?: boolean }) {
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
