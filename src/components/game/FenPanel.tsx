"use client";

import { FormEvent, useState } from "react";
import Panel from "@/components/ui/Panel";
import PixelButton from "@/components/ui/PixelButton";
import PixelInput from "@/components/ui/PixelInput";
import { isValidFen } from "@/lib/chess";
import { sfx } from "@/lib/sound";

type Props = {
  fen: string;
  /** when provided, the panel also lets the user load a custom FEN */
  onLoadFen?: (fen: string) => void;
};

export default function FenPanel({ fen, onLoadFen }: Props) {
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(
    null,
  );
  const [draft, setDraft] = useState("");

  const flash = (text: string, ok: boolean) => {
    setMessage({ text, ok });
    window.setTimeout(() => setMessage(null), 2000);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(fen);
      flash("Copied FEN to clipboard", true);
    } catch {
      flash("Couldn't access the clipboard", false);
    }
  };

  const load = (e: FormEvent) => {
    e.preventDefault();
    const value = draft.trim();
    if (!value || !onLoadFen) return;
    if (!isValidFen(value)) {
      sfx.error();
      flash("Invalid FEN string", false);
      return;
    }
    onLoadFen(value);
    setDraft("");
    flash("Position loaded", true);
  };

  return (
    <Panel title="FEN" accent="muted">
      <div className="flex items-stretch gap-2">
        <code
          className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap border-2 border-line bg-bg px-2 py-1.5 font-body text-lg text-muted"
          title={fen}
        >
          {fen}
        </code>
        <PixelButton size="sm" onClick={copy} aria-label="Copy FEN">
          Copy
        </PixelButton>
      </div>

      {onLoadFen && (
        <form onSubmit={load} className="mt-2 flex items-stretch gap-2">
          <PixelInput
            aria-label="Custom FEN"
            placeholder="Paste a FEN..."
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="min-w-0 py-1.5 text-lg"
            spellCheck={false}
            autoComplete="off"
          />
          <PixelButton size="sm" type="submit" variant="ghost">
            Load
          </PixelButton>
        </form>
      )}

      <p
        className={`mt-1 min-h-[1.25rem] text-lg ${message?.ok ? "text-success" : "text-danger"}`}
        aria-live="polite"
      >
        {message?.text ?? ""}
      </p>
    </Panel>
  );
}
