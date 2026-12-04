"use client";

import { useCallback, useSyncExternalStore } from "react";

// Tiny localStorage-backed store. Values are strings; every hook using the same
// key stays in sync (including across tabs via the `storage` event).

const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

export function readSetting(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeSetting(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // storage unavailable (private mode etc.) -- setting just won't persist
  }
  listeners.forEach((l) => l());
}

export function usePersistentSetting<T extends string>(
  key: string,
  fallback: T,
  allowed: readonly T[],
): [T, (v: T) => void] {
  const raw = useSyncExternalStore(
    subscribe,
    () => readSetting(key),
    () => null,
  );
  const value =
    raw !== null && (allowed as readonly string[]).includes(raw)
      ? (raw as T)
      : fallback;
  const set = useCallback((v: T) => writeSetting(key, v), [key]);
  return [value, set];
}

export const SETTINGS = {
  sound: "chessticulate.sound",
  crt: "chessticulate.crt",
  difficulty: "chessticulate.difficulty",
} as const;

const ON_OFF = ["on", "off"] as const;

export function useSoundSetting() {
  return usePersistentSetting(SETTINGS.sound, "on", ON_OFF);
}

export function useCrtSetting() {
  return usePersistentSetting(SETTINGS.crt, "on", ON_OFF);
}
