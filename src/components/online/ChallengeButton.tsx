"use client";

import { getCookie } from "cookies-next";
import { ChallengeData } from "@/types";
import PixelButton from "@/components/ui/PixelButton";

type Props = {
  activeChallenge: ChallengeData | null;
  setActiveChallenge(c: ChallengeData | null): void;
};

export default function ChallengeButton({
  activeChallenge,
  setActiveChallenge,
}: Props) {
  const token = getCookie("token") as string;

  const createChallenge = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_CHESSTICULATE_API_URL}/challenges`,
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

      const res = await response.json();

      setActiveChallenge(res);
    } catch (error) {
      console.error("There was a problem with the fetch operation:", error);
    }
  };

  const cancelChallenge = async () => {
    if (!activeChallenge) return;

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_CHESSTICULATE_API_URL}/challenges/${activeChallenge.id}/cancel`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }

      setActiveChallenge(null);
      // later: refetch challenges / clear activeChallenge in parent
    } catch (error) {
      console.error("There was a problem cancelling the challenge:", error);
    }
  };

  return (
    <PixelButton
      variant={activeChallenge ? "ghost" : "primary"}
      size="lg"
      block
      onClick={activeChallenge ? cancelChallenge : createChallenge}
    >
      {activeChallenge ? "Cancel challenge" : "Create challenge"}
    </PixelButton>
  );
}
