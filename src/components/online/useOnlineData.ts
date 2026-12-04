"use client";

import { useEffect, useRef, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { ChallengeData, GameData, GameTab, InvitationData, Jwt } from "@/types";
import { AppliedMove, applyMove } from "@/lib/chess";

const API = process.env.NEXT_PUBLIC_CHESSTICULATE_API_URL;

/**
 * All server state for the logged-in dashboard: games, challenges, invitations,
 * the live update stream for the open game, and move submission.
 * Requests are unchanged from the previous Dashboard implementation.
 */
export function useOnlineData(token: string | null | undefined) {
  const [currentGame, setCurrentGame] = useState<GameData | null>(null);
  const [activeGames, setActiveGames] = useState<GameData[] | null>(null);
  const [completedGames, setCompletedGames] = useState<GameData[] | null>(null);
  const [challenges, setChallenges] = useState<ChallengeData[]>([]);
  const [recvdInvitations, setRecvdInvitations] = useState<InvitationData[]>(
    [],
  );
  const [sentInvitations, setSentInvitations] = useState<InvitationData[]>([]);
  const [gameTab, setGameTab] = useState<GameTab>("active games");
  const [activeChallenge, setActiveChallenge] = useState<ChallengeData | null>(
    null,
  );
  const [moveError, setMoveError] = useState<{
    gameId: number;
    message: string;
  } | null>(null);

  // pagination
  const [challengeSkip, setChallengeSkip] = useState(0);
  const [gameSkip, setGameSkip] = useState(0);

  // our own move, applied optimistically and awaiting its echo on the stream
  const pendingMove = useRef<{ gameId: number; move: string } | null>(null);

  const currentGameId = currentGame?.id;

  // ACTIVE GAMES
  // currentGame id is a dependency so the list refreshes after accepting a
  // challenge or closing a game.
  useEffect(() => {
    if (!token) {
      return;
    }
    (async () => {
      const decodedToken = jwtDecode<Jwt>(token);
      try {
        const response = await fetch(
          `${API}/games?player_id=${decodedToken.user_id}&is_active=True&limit=5&skip=${gameSkip}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (!response.ok) {
          throw new Error(
            `response was not ok: ${response.status} ${response.statusText}`,
          );
        }

        const result = await response.json();
        setActiveGames(result);
      } catch (error) {
        console.error("there was a problem fetching active games:", error);
      }
    })();
  }, [token, currentGameId, gameSkip]);

  // CHALLENGES
  // activeChallenge is included so challenges refresh whenever a challenge is
  // created or canceled
  useEffect(() => {
    if (!token) {
      return;
    }
    const fetchChallenges = async () => {
      try {
        const response = await fetch(
          `${API}/challenges?skip=${challengeSkip}&limit=5`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (!response.ok) {
          throw new Error("Network response was not ok");
        }

        const result = await response.json();

        setChallenges(result);
      } catch (error) {
        console.error("There was a problem with the fetch operation:", error);
      }
    };

    fetchChallenges();
  }, [token, activeChallenge, challengeSkip]);

  // LONG GET CURRENT GAME (server-sent events)
  useEffect(() => {
    if (!token || !currentGameId) return;

    const controller = new AbortController();

    (async () => {
      const res = await fetch(`${API}/games/${currentGameId}/update`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "text/event-stream",
        },
        signal: controller.signal,
      });

      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
      if (!res.body) throw new Error("No response body");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // SSE frames end with a blank line
        const frames = buffer.split("\n\n");
        buffer = frames.pop() ?? "";

        for (const frame of frames) {
          // ignore comments like ": ping"
          const dataLines = frame
            .split("\n")
            .filter((l) => l.startsWith("data:"))
            .map((l) => l.slice(5).trim());

          if (!dataLines.length) continue;

          const dataStr = dataLines.join("\n");

          const payload = (() => {
            try {
              return JSON.parse(dataStr);
            } catch {
              return dataStr;
            }
          })();

          if (!payload || typeof payload.move !== "string") continue;

          let suffix = "";
          if (payload.status === "check") {
            suffix = "+";
          } else if (payload.status === "checkmate") {
            suffix = "#";
          }

          const move = payload.move.replace(/[+#]/g, "");
          const pending = pendingMove.current;
          const isOwnEcho =
            !!pending &&
            pending.gameId === currentGameId &&
            pending.move === move;
          if (isOwnEcho) pendingMove.current = null;

          setCurrentGame((prev: GameData | null) => {
            if (!prev || prev.id !== currentGameId) return prev;
            const serverFields = {
              fen: payload.fen,
              status: payload.status,
              whomst:
                typeof payload.whomst === "number"
                  ? payload.whomst
                  : prev.whomst,
            };
            if (isOwnEcho) {
              // already shown optimistically: just adopt the server's position
              return { ...prev, ...serverFields };
            }
            const applied = applyMove(prev.fen, null, move);
            return {
              ...prev,
              ...serverFields,
              move_hist: [...prev.move_hist, `${move}${suffix}`],
              lastMove: applied?.lastMove ?? null,
            };
          });
        }
      }
    })().catch((err) => {
      if ((err as Error).name !== "AbortError") {
        console.error("stream error:", err);
      }
    });

    return () => controller.abort();
  }, [token, currentGameId]);

  // COMPLETED GAMES
  useEffect(() => {
    if (!token) {
      return;
    }
    (async () => {
      const decodedToken = jwtDecode<Jwt>(token);
      try {
        const response = await fetch(
          `${API}/games?player_id=${decodedToken.user_id}&is_active=False`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (!response.ok) {
          throw new Error(
            `response was not ok: ${response.status} ${response.statusText}`,
          );
        }

        const result = await response.json();
        setCompletedGames(result);
      } catch (error) {
        console.error("there was a problem fetching completed games:", error);
      }
    })();
  }, [token]);

  // RECEIVED INVITATIONS
  useEffect(() => {
    if (!token) {
      return;
    }
    (async () => {
      const decodedToken = jwtDecode<Jwt>(token);
      const uid = decodedToken.user_id;
      try {
        const response = await fetch(
          `${API}/invitations?to_id=${uid}&status=PENDING`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (!response.ok) {
          throw new Error(
            `response was not ok: ${response.status} ${response.statusText}`,
          );
        }

        const result = await response.json();
        setRecvdInvitations(result);
      } catch (error) {
        console.error(
          "there was a problem fetching received invitations:",
          error,
        );
      }
    })();
  }, [token]);

  // SENT INVITATIONS
  useEffect(() => {
    if (!token) {
      return;
    }
    (async () => {
      const decodedToken = jwtDecode<Jwt>(token);
      const uid = decodedToken.user_id;
      try {
        const response = await fetch(`${API}/invitations?from_id=${uid}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error(
            `response was not ok: ${response.status} ${response.statusText}`,
          );
        }

        const result = await response.json();
        setSentInvitations(result);
      } catch (error) {
        console.error("there was a problem fetching sent invitations:", error);
      }
    })();
  }, [token]);

  /** Submit a move in the open online game (shown optimistically). */
  const submitMove = async (m: AppliedMove) => {
    if (!currentGame || !token) {
      return;
    }
    const snapshot = currentGame;
    // remove suffix
    const move = m.san.replace(/[+#]/g, "");
    const opponent =
      snapshot.whomst === snapshot.white ? snapshot.black : snapshot.white;

    pendingMove.current = { gameId: snapshot.id, move };
    setMoveError(null);
    setCurrentGame({
      ...snapshot,
      fen: m.fen,
      status: m.status,
      whomst: opponent,
      move_hist: [...snapshot.move_hist, m.san],
      lastMove: m.lastMove,
    });

    try {
      const response = await fetch(`${API}/games/${snapshot.id}/move`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ move }),
      });

      if (!response.ok)
        throw new Error(
          `failed to submit move: ${response.status} ${response.statusText}`,
        );
    } catch (error) {
      console.error("Error:", error);
      // roll back the optimistic move unless the server already echoed it
      if (pendingMove.current?.move === move) {
        pendingMove.current = null;
        setCurrentGame((prev) =>
          prev && prev.id === snapshot.id ? snapshot : prev,
        );
        setMoveError({
          gameId: snapshot.id,
          message: "Move rejected by the server. Try again.",
        });
      }
    }
  };

  return {
    currentGame,
    setCurrentGame,
    activeGames,
    completedGames,
    challenges,
    recvdInvitations,
    sentInvitations,
    gameTab,
    setGameTab,
    activeChallenge,
    setActiveChallenge,
    challengeSkip,
    setChallengeSkip,
    gameSkip,
    setGameSkip,
    submitMove,
    moveError,
  };
}
