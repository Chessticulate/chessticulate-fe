"use client";

import { useState } from "react";
import Modal from "@/components/ui/Modal";
import PixelButton from "@/components/ui/PixelButton";
import { sfx } from "@/lib/sound";

type Props = {
  gameId: number;
  token: string;
  onForfeited: () => void;
};

export default function Forfeit({ gameId, token, onForfeited }: Props) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const forfeit = async () => {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_CHESSTICULATE_API_URL}/games/${gameId}/forfeit`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      await response.json();

      sfx.lose();
      setConfirming(false);
      onForfeited();
    } catch (error) {
      console.error("There was a problem with the fetch operation:", error);
      setError("Couldn't forfeit. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PixelButton variant="danger" block onClick={() => setConfirming(true)}>
        Forfeit
      </PixelButton>
      <Modal
        open={confirming}
        onClose={() => setConfirming(false)}
        labelledBy="forfeit-title"
        className="border-danger shadow-none"
      >
        <h2
          id="forfeit-title"
          className="font-pixel text-px-lg uppercase text-danger"
        >
          Forfeit?
        </h2>
        <p className="mt-3 text-xl text-muted">
          This ends the game and counts as a loss.
        </p>
        {error && <p className="mt-2 text-lg text-danger">{error}</p>}
        <div className="mt-6 flex justify-center gap-3">
          <PixelButton variant="ghost" onClick={() => setConfirming(false)}>
            Keep playing
          </PixelButton>
          <PixelButton
            variant="danger"
            onClick={forfeit}
            disabled={busy}
            silent
          >
            {busy ? "..." : "Forfeit"}
          </PixelButton>
        </div>
      </Modal>
    </>
  );
}
