"use client";

import { ReactNode, useEffect } from "react";
import { unlockAudio } from "@/lib/sound";
import { useCrtSetting } from "@/lib/storage";

/** App-wide client chrome: CRT overlay + unlocking WebAudio on first gesture. */
export default function ArcadeShell({ children }: { children: ReactNode }) {
  const [crt] = useCrtSetting();

  useEffect(() => {
    // browsers only allow an AudioContext to start from a user gesture
    const unlock = () => unlockAudio();
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  return (
    <>
      {children}
      {crt === "on" && <div className="crt-overlay" aria-hidden="true" />}
    </>
  );
}
