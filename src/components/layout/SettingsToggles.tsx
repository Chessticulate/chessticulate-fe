"use client";

import PixelIcon from "@/components/ui/PixelIcon";
import { useCrtSetting, useSoundSetting } from "@/lib/storage";
import { sfx, unlockAudio } from "@/lib/sound";

const toggleClass = (on: boolean) =>
  `inline-flex h-9 items-center gap-1.5 border-2 px-2 font-pixel text-px-xs uppercase transition-colors ${
    on
      ? "border-cyan text-cyan hover:bg-cyan hover:text-bg"
      : "border-line text-muted hover:border-ink hover:text-ink"
  }`;

export default function SettingsToggles() {
  const [sound, setSound] = useSoundSetting();
  const [crt, setCrt] = useCrtSetting();
  const soundOn = sound === "on";
  const crtOn = crt === "on";

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        className={toggleClass(soundOn)}
        aria-pressed={soundOn}
        aria-label={
          soundOn ? "Sound on (click to mute)" : "Sound muted (click to unmute)"
        }
        title={soundOn ? "Mute sound" : "Unmute sound"}
        onClick={() => {
          setSound(soundOn ? "off" : "on");
          if (!soundOn) {
            unlockAudio();
            sfx.blip();
          }
        }}
      >
        <PixelIcon name={soundOn ? "sound" : "mute"} className="h-4 w-4" />
        <span className="hidden sm:inline">{soundOn ? "Snd" : "Mute"}</span>
      </button>
      <button
        type="button"
        className={toggleClass(crtOn)}
        aria-pressed={crtOn}
        aria-label={crtOn ? "CRT effect on" : "CRT effect off"}
        title={crtOn ? "Turn CRT effect off" : "Turn CRT effect on"}
        onClick={() => {
          sfx.blip();
          setCrt(crtOn ? "off" : "on");
        }}
      >
        <PixelIcon name="crt" className="h-4 w-4" />
        <span className="hidden sm:inline">CRT</span>
      </button>
    </div>
  );
}
