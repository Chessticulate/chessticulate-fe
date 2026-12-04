"use client";

import { useSyncExternalStore } from "react";
import { getCookie } from "cookies-next";
import { jwtDecode } from "jwt-decode";
import { Jwt } from "@/types";

const noopSubscribe = () => () => {};

/**
 * The auth token cookie. `undefined` while rendering on the server / during
 * hydration (unknown), `null` when logged out, otherwise the JWT string.
 * Reading it this way avoids server/client hydration mismatches.
 */
export function useToken(): string | null | undefined {
  return useSyncExternalStore(
    noopSubscribe,
    () => {
      const t = getCookie("token");
      return typeof t === "string" && t ? t : null;
    },
    () => undefined,
  );
}

export function decodeToken(token: string | null | undefined): Jwt | null {
  if (!token) return null;
  try {
    return jwtDecode<Jwt>(token);
  } catch {
    return null;
  }
}
