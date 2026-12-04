import { Color, LastMove } from "@/types";

// shallowpink ships no types; it is used exactly as before for rules/legal moves.
const Shallowpink = require("shallowpink");

export type Engine = any;

export const START_FEN =
  "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

export const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];

// Board coordinates follow shallowpink: x = file index (a=0), y = 0 at rank 8.
export function squareName(x: number, y: number) {
  return `${FILES[x]}${8 - y}`;
}

export function createEngine(
  fen: string,
  states?: Map<number, number> | null,
): Engine {
  // clone states: the engine mutates the map it is given
  const s = states instanceof Map ? new Map(states) : undefined;
  return new Shallowpink(fen, s);
}

export function isValidFen(fen: string): boolean {
  try {
    const e = new Shallowpink(fen.trim());
    return typeof e.toFEN() === "string";
  } catch {
    return false;
  }
}

/** 8x8 grid [y][x] of FEN piece letters (or null), parsed straight from the FEN. */
export function fenToGrid(fen: string): (string | null)[][] {
  const rows = fen.split(" ")[0].split("/");
  return rows.map((row) => {
    const out: (string | null)[] = [];
    for (const ch of row) {
      if (/\d/.test(ch)) {
        for (let i = 0; i < Number(ch); i++) out.push(null);
      } else {
        out.push(ch);
      }
    }
    return out;
  });
}

export function sideToMove(fen: string): Color {
  return fen.split(" ")[1] === "b" ? "black" : "white";
}

export function other(c: Color): Color {
  return c === "white" ? "black" : "white";
}

export const ILLEGAL_RESULTS = [
  "invalid move",
  "player is still in check",
  "move puts player in check",
  "game over",
  "promotion pending",
  "invalid piece type",
];

export const DRAW_STATUSES = [
  "draw",
  "stalemate",
  "insufficient material",
  "three-fold repetition",
  "fifty-move rule",
];

export function isTerminal(status: string | undefined | null) {
  return status === "checkmate" || DRAW_STATUSES.includes(status ?? "");
}

/** Status of the position as the engine sees it (used when the API gives none). */
export function deriveStatus(
  fen: string,
  states?: Map<number, number> | null,
): string {
  try {
    return createEngine(fen, states).checkGameStatus();
  } catch {
    return "";
  }
}

export type GameSummary = {
  turn: Color;
  check: boolean;
  checkmate: boolean;
  draw: boolean;
  gameOver: boolean;
  winner: Color | null;
  status: string;
};

export function summarize(fen: string, status?: string | null): GameSummary {
  const s = status || deriveStatus(fen);
  const turn = sideToMove(fen);
  const checkmate = s === "checkmate";
  const draw = DRAW_STATUSES.includes(s);
  return {
    turn,
    check: s === "check" || checkmate,
    checkmate,
    draw,
    gameOver: checkmate || draw,
    // the side to move is the one that got mated
    winner: checkmate ? other(turn) : null,
    status: s,
  };
}

export function statusHeadline(summary: GameSummary): string {
  const turn = summary.turn === "white" ? "WHITE" : "BLACK";
  switch (summary.status) {
    case "checkmate":
      return `CHECKMATE! ${summary.winner === "white" ? "WHITE" : "BLACK"} WINS`;
    case "stalemate":
      return "DRAW: STALEMATE";
    case "draw":
      return "DRAW";
    case "insufficient material":
      return "DRAW: INSUFFICIENT MATERIAL";
    case "three-fold repetition":
      return "DRAW: THREE-FOLD REPETITION";
    case "fifty-move rule":
      return "DRAW: FIFTY-MOVE RULE";
    case "check":
      return `${turn} TO MOVE: CHECK!`;
    default:
      return `${turn} TO MOVE`;
  }
}

/** Destination square of a SAN move for `color` (castles map to the king's square). */
export function sanDestination(san: string, color: Color): [number, number] {
  const clean = san.replace(/[+#]/g, "");
  const backRank = color === "white" ? 7 : 0;
  if (clean === "O-O") return [6, backRank];
  if (clean === "O-O-O") return [2, backRank];
  const body = clean.split("=")[0];
  const sq = body.slice(-2);
  return [FILES.indexOf(sq[0]), 8 - Number(sq[1])];
}

export type AppliedMove = {
  san: string;
  status: string;
  fen: string;
  states: Map<number, number>;
  lastMove: LastMove | null;
};

/** Plays `san` on the position; returns null if the engine rejects it. */
export function applyMove(
  fen: string,
  states: Map<number, number> | null | undefined,
  san: string,
): AppliedMove | null {
  let engine: Engine;
  try {
    engine = createEngine(fen, states);
  } catch {
    return null;
  }
  const result: string = engine.move(san);
  if (ILLEGAL_RESULTS.includes(result)) return null;
  const clean = san.replace(/[+#]/g, "");
  const suffix = result === "checkmate" ? "#" : result === "check" ? "+" : "";
  return {
    san: clean + suffix,
    status: result,
    fen: engine.toFEN(),
    states: engine.states,
    lastMove:
      engine.lastOrig && engine.lastDest
        ? { orig: engine.lastOrig, dest: engine.lastDest }
        : null,
  };
}

const START_COUNTS: Record<string, number> = { p: 8, n: 2, b: 2, r: 2, q: 1 };
const VALUES: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 };

export type Material = {
  // pieces captured BY each side (FEN letters of the victims)
  capturedBy: Record<Color, string[]>;
  // positive => white ahead
  balance: number;
};

export function material(fen: string): Material {
  const counts: Record<string, number> = {};
  for (const ch of fen.split(" ")[0]) {
    if (/[a-zA-Z]/.test(ch)) counts[ch] = (counts[ch] ?? 0) + 1;
  }
  const capturedBy: Record<Color, string[]> = { white: [], black: [] };
  let balance = 0;
  for (const p of ["q", "r", "b", "n", "p"]) {
    const missingBlack = Math.max(0, START_COUNTS[p] - (counts[p] ?? 0));
    const missingWhite = Math.max(
      0,
      START_COUNTS[p] - (counts[p.toUpperCase()] ?? 0),
    );
    for (let i = 0; i < missingBlack; i++) capturedBy.white.push(p);
    for (let i = 0; i < missingWhite; i++)
      capturedBy.black.push(p.toUpperCase());
    balance += ((counts[p.toUpperCase()] ?? 0) - (counts[p] ?? 0)) * VALUES[p];
  }
  return { capturedBy, balance };
}
