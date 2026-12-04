"use client";

import {
  KeyboardEvent,
  PointerEvent,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Color, LastMove } from "@/types";
import {
  AppliedMove,
  applyMove,
  createEngine,
  Engine,
  fenToGrid,
  FILES,
  sanDestination,
  sideToMove,
  squareName,
} from "@/lib/chess";
import { sfx } from "@/lib/sound";
import PixelPiece, { pieceLabel } from "@/components/board/PixelPiece";
import PromotionPicker from "@/components/board/PromotionPicker";

type Sq = [number, number];

type Target = { sans: string[]; capture: boolean };

type Props = {
  fen: string;
  states?: Map<number, number> | null;
  perspective: Color;
  lastMove?: LastMove | null;
  /**
   * Which side the user may move: a color, "both" (whoever is to move, e.g. the
   * sandbox) or null (board locked, e.g. game over / waiting for opponent).
   */
  movable: Color | "both" | null;
  onMove: (move: AppliedMove) => void;
  ariaLabel?: string;
};

const key = (x: number, y: number) => `${x},${y}`;

function usePrefersReducedMotion() {
  const ref = useRef(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    ref.current = mq.matches;
    const onChange = () => (ref.current = mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return ref;
}

export default function Chessboard({
  fen,
  states,
  perspective,
  lastMove,
  movable,
  onMove,
  ariaLabel = "Chess board",
}: Props) {
  const boardRef = useRef<HTMLDivElement>(null);
  const floatRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  // selection is tied to the position it was made in, so it clears itself
  // whenever the position changes (opponent move, reset, new FEN...)
  const [selection, setSelection] = useState<{ fen: string; sq: Sq } | null>(
    null,
  );
  const [promotion, setPromotion] = useState<{
    fen: string;
    to: Sq;
    base: string;
    animate: boolean;
  } | null>(null);
  const [dragging, setDragging] = useState<{ from: Sq; piece: string } | null>(
    null,
  );
  const [hoverSq, setHoverSq] = useState<string | null>(null);
  const [focusSq, setFocusSq] = useState<Sq | null>(null);

  const dragRef = useRef<{
    from: Sq;
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    moved: boolean;
    toggleOff: boolean;
  } | null>(null);
  // the position we just produced by dropping a piece: no slide animation for it
  const skipAnimFenRef = useRef<string | null>(null);
  const prevFenRef = useRef(fen);

  const grid = useMemo(() => fenToGrid(fen), [fen]);
  const turn = sideToMove(fen);

  const engine: Engine | null = useMemo(() => {
    try {
      return createEngine(fen, states);
    } catch {
      return null;
    }
  }, [fen, states]);

  const gameOver = engine ? engine.gameOver : true;
  const inCheck = engine ? engine.check : false;
  const movableSide: Color | null =
    gameOver || !movable
      ? null
      : movable === "both" || movable === turn
        ? turn
        : null;

  const selected = selection && selection.fen === fen ? selection.sq : null;
  const pendingPromotion =
    promotion && promotion.fen === fen ? promotion : null;

  const targets = useMemo(() => {
    const map = new Map<string, Target>();
    if (!selected) return map;
    try {
      const e = createEngine(fen, states);
      const piece = e.board.get(selected[0], selected[1]);
      if (!piece) return map;
      const moves: string[] = e.legalMoves(piece);
      for (const san of moves) {
        const [x, y] = sanDestination(san, piece.color);
        const k = key(x, y);
        const entry = map.get(k) ?? { sans: [], capture: false };
        entry.sans.push(san);
        entry.capture = entry.capture || san.includes("x");
        map.set(k, entry);
      }
    } catch {
      // invalid position: no moves
    }
    return map;
  }, [fen, states, selected]);

  const kingInCheck = useMemo((): string | null => {
    if (!inCheck) return null;
    const king = turn === "white" ? "K" : "k";
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 8; x++) if (grid[y][x] === king) return key(x, y);
    return null;
  }, [inCheck, turn, grid]);

  const isMovablePiece = (x: number, y: number) => {
    const p = grid[y]?.[x];
    if (!p || !movableSide) return false;
    const color: Color = p === p.toUpperCase() ? "white" : "black";
    return color === movableSide;
  };

  // ---- display <-> board coordinates ----
  const flip = perspective === "black";
  const toBoard = (dc: number, dr: number): Sq =>
    flip ? [7 - dc, 7 - dr] : [dc, dr];
  const toDisplay = (x: number, y: number): Sq =>
    flip ? [7 - x, 7 - y] : [x, y];

  const squareFromPoint = (clientX: number, clientY: number): Sq | null => {
    const el = boardRef.current;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const dc = Math.floor(((clientX - r.left) / r.width) * 8);
    const dr = Math.floor(((clientY - r.top) / r.height) * 8);
    if (dc < 0 || dc > 7 || dr < 0 || dr > 7) return null;
    return toBoard(dc, dr);
  };

  // ---- actions ----
  const clearSelection = () => {
    setSelection(null);
    setPromotion(null);
  };

  const select = (sq: Sq) => {
    sfx.select();
    setSelection({ fen, sq });
  };

  const playSan = (san: string, animate: boolean) => {
    const result = applyMove(fen, states, san);
    clearSelection();
    if (!result) {
      sfx.error();
      return;
    }
    if (!animate) skipAnimFenRef.current = result.fen;
    onMove(result);
  };

  const commit = (to: Sq, animate: boolean) => {
    const target = targets.get(key(to[0], to[1]));
    if (!target) return false;
    if (target.sans.some((s) => s.includes("="))) {
      setPromotion({ fen, to, base: target.sans[0], animate });
      return true;
    }
    playSan(target.sans[0], animate);
    return true;
  };

  /** click / Enter on a square */
  const activate = (sq: Sq) => {
    if (pendingPromotion) return;
    if (selected && targets.has(key(sq[0], sq[1]))) {
      commit(sq, true);
      return;
    }
    if (selected && selected[0] === sq[0] && selected[1] === sq[1]) {
      clearSelection();
      return;
    }
    if (isMovablePiece(sq[0], sq[1])) {
      select(sq);
      return;
    }
    clearSelection();
  };

  // ---- pointer (mouse + touch + pen) ----
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if (pendingPromotion) {
      setPromotion(null);
      return;
    }
    const sq = squareFromPoint(e.clientX, e.clientY);
    if (!sq) return;
    setFocusSq(sq);

    if (selected && targets.has(key(sq[0], sq[1]))) {
      commit(sq, true);
      return;
    }

    if (isMovablePiece(sq[0], sq[1])) {
      e.preventDefault();
      const alreadySelected =
        !!selected && selected[0] === sq[0] && selected[1] === sq[1];
      if (!alreadySelected) select(sq);
      dragRef.current = {
        from: sq,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        moved: false,
        toggleOff: alreadySelected,
      };
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }

    clearSelection();
  };

  const positionFloat = (clientX: number, clientY: number) => {
    const el = boardRef.current;
    const f = floatRef.current;
    if (!el || !f) return;
    const r = el.getBoundingClientRect();
    const size = r.width / 8;
    f.style.width = `${size}px`;
    f.style.height = `${size}px`;
    f.style.transform = `translate(${clientX - r.left - size / 2}px, ${
      clientY - r.top - size / 2
    }px) scale(1.15)`;
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    d.lastX = e.clientX;
    d.lastY = e.clientY;
    if (!d.moved) {
      if (Math.hypot(e.clientX - d.startX, e.clientY - d.startY) < 5) return;
      d.moved = true;
      setDragging({ from: d.from, piece: grid[d.from[1]][d.from[0]] ?? "" });
    }
    positionFloat(e.clientX, e.clientY);
    const over = squareFromPoint(e.clientX, e.clientY);
    const k = over ? key(over[0], over[1]) : null;
    if (k !== hoverSq) setHoverSq(k);
  };

  const endDrag = () => {
    dragRef.current = null;
    setDragging(null);
    setHoverSq(null);
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    if (d.moved) {
      const over = squareFromPoint(e.clientX, e.clientY);
      if (over) commit(over, false);
    } else if (d.toggleOff) {
      clearSelection();
    }
    endDrag();
  };

  // keep the floating piece glued to the pointer from the first frame
  useLayoutEffect(() => {
    const d = dragRef.current;
    if (!dragging || !floatRef.current || !d) return;
    positionFloat(d.lastX, d.lastY);
    floatRef.current.style.visibility = "visible";
  }, [dragging]);

  // click outside the board deselects
  useEffect(() => {
    const onDown = (e: globalThis.PointerEvent) => {
      const root = boardRef.current?.parentElement?.parentElement;
      if (root && !root.contains(e.target as Node)) {
        setSelection(null);
        setPromotion(null);
      }
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);

  // ---- slide animation for the last move ----
  useLayoutEffect(() => {
    if (prevFenRef.current === fen) return;
    prevFenRef.current = fen;
    if (skipAnimFenRef.current === fen) {
      skipAnimFenRef.current = null;
      return;
    }
    if (!lastMove || reducedMotion.current) return;
    const [ox, oy] = lastMove.orig;
    const [dx, dy] = lastMove.dest;
    const el = boardRef.current?.querySelector<HTMLElement>(
      `[data-piece-at="${key(dx, dy)}"]`,
    );
    if (!el || typeof el.animate !== "function") return;
    const s = flip ? -1 : 1;
    el.style.zIndex = "30";
    const anim = el.animate(
      [
        {
          transform: `translate(${(ox - dx) * 100 * s}%, ${(oy - dy) * 100 * s}%)`,
        },
        { transform: "translate(0, 0)" },
      ],
      { duration: 190, easing: "cubic-bezier(0.25, 0.8, 0.25, 1)" },
    );
    anim.onfinish = anim.oncancel = () => {
      el.style.zIndex = "";
    };
  }, [fen, lastMove, flip, reducedMotion]);

  // ---- keyboard ----
  const defaultFocus = (): Sq => {
    if (selected) return selected;
    return toBoard(4, 6);
  };
  const activeFocus = focusSq ?? defaultFocus();

  const focusSquare = (sq: Sq) => {
    setFocusSq(sq);
    boardRef.current
      ?.querySelector<HTMLElement>(`[data-sq="${key(sq[0], sq[1])}"]`)
      ?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    // only handle keys aimed at squares (not e.g. the promotion picker buttons)
    if (!(e.target as HTMLElement).dataset?.sq) return;
    const [dc, dr] = toDisplay(activeFocus[0], activeFocus[1]);
    let next: Sq | null = null;
    switch (e.key) {
      case "ArrowUp":
        next = [dc, Math.max(0, dr - 1)];
        break;
      case "ArrowDown":
        next = [dc, Math.min(7, dr + 1)];
        break;
      case "ArrowLeft":
        next = [Math.max(0, dc - 1), dr];
        break;
      case "ArrowRight":
        next = [Math.min(7, dc + 1), dr];
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        activate(activeFocus);
        return;
      case "Escape":
        clearSelection();
        return;
      default:
        return;
    }
    e.preventDefault();
    focusSquare(toBoard(next[0], next[1]));
  };

  // ---- render ----
  const lastOrigKey = lastMove?.orig
    ? key(lastMove.orig[0], lastMove.orig[1])
    : null;
  const lastDestKey = lastMove?.dest
    ? key(lastMove.dest[0], lastMove.dest[1])
    : null;
  const selectedKey = selected ? key(selected[0], selected[1]) : null;
  const focusKey = key(activeFocus[0], activeFocus[1]);

  const squares = [];
  for (let dr = 0; dr < 8; dr++) {
    for (let dc = 0; dc < 8; dc++) {
      const [x, y] = toBoard(dc, dr);
      const k = key(x, y);
      const piece = grid[y]?.[x] ?? null;
      const light = (x + y) % 2 === 0;
      const target = targets.get(k);
      const isDragOrigin =
        dragging && dragging.from[0] === x && dragging.from[1] === y;
      const movablePiece = isMovablePiece(x, y);

      const labelParts = [
        squareName(x, y),
        piece ? pieceLabel(piece) : "empty",
      ];
      if (k === selectedKey) labelParts.push("selected");
      if (target) labelParts.push(target.capture ? "capture" : "legal move");
      if (k === kingInCheck) labelParts.push("in check");

      squares.push(
        <div
          key={k}
          data-sq={k}
          role="button"
          tabIndex={k === focusKey ? 0 : -1}
          aria-label={labelParts.join(", ")}
          onFocus={() => setFocusSq([x, y])}
          className={`relative ${light ? "bg-sq-light" : "bg-sq-dark"} ${
            movablePiece || target ? "cursor-pointer" : ""
          } focus-visible:z-20 focus-visible:outline focus-visible:outline-[3px] focus-visible:-outline-offset-[3px] focus-visible:outline-cyan`}
          style={{
            // let the page scroll on touch unless the finger starts on something draggable
            touchAction: movablePiece ? "none" : "manipulation",
          }}
        >
          {(k === lastOrigKey || k === lastDestKey) && (
            <div className="absolute inset-0 bg-yellow/30 shadow-[inset_0_0_0_3px_rgb(var(--c-yellow)/0.9)]" />
          )}
          {k === selectedKey && (
            <div className="absolute inset-0 bg-cyan/45 shadow-[inset_0_0_0_3px_rgb(var(--c-cyan))]" />
          )}
          {k === kingInCheck && <div className="sq-check absolute inset-0" />}
          {dragging && hoverSq === k && target && (
            <div className="absolute inset-0 shadow-[inset_0_0_0_4px_rgb(var(--c-ink))]" />
          )}

          {piece && (
            <div
              data-piece-at={k}
              className={`pointer-events-none absolute inset-0 p-[7%] ${
                isDragOrigin ? "opacity-30" : ""
              }`}
            >
              <PixelPiece
                piece={piece}
                className="h-full w-full drop-shadow-[0_2px_0_rgb(0_0_0/0.35)]"
              />
            </div>
          )}

          {target &&
            (target.capture ? (
              <div className="sq-capture pointer-events-none absolute inset-[4%] z-10" />
            ) : (
              <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                <div className="h-[24%] w-[24%] bg-bg/55 shadow-[0_0_0_2px_rgb(var(--c-pink)/0.55)]" />
              </div>
            ))}
        </div>,
      );
    }
  }

  const files = flip ? [...FILES].reverse() : FILES;
  const ranks = flip
    ? ["1", "2", "3", "4", "5", "6", "7", "8"]
    : ["8", "7", "6", "5", "4", "3", "2", "1"];

  const moverColor: Color = turn;

  return (
    <div className="grid w-full grid-cols-[0.875rem_1fr] grid-rows-[1fr_0.875rem] gap-1 sm:grid-cols-[1rem_1fr] sm:grid-rows-[1fr_1rem]">
      <div
        className="grid grid-rows-8 font-pixel text-[0.5rem] text-muted sm:text-px-xs"
        aria-hidden="true"
      >
        {ranks.map((r) => (
          <span key={r} className="flex items-center justify-center">
            {r}
          </span>
        ))}
      </div>

      <div className="relative border-4 border-surface-2 shadow-[0_0_0_2px_rgb(var(--c-pink)/0.8),0_0_24px_rgb(var(--c-pink)/0.35)]">
        <div
          ref={boardRef}
          role="group"
          aria-label={`${ariaLabel}. ${turn} to move. Use arrow keys to move between squares and Enter to select or move.`}
          className="relative grid aspect-square w-full select-none grid-cols-8 grid-rows-8"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={endDrag}
          onLostPointerCapture={() => {
            if (dragRef.current) endDrag();
          }}
          onKeyDown={onKeyDown}
          onContextMenu={(e) => e.preventDefault()}
        >
          {squares}

          {dragging && (
            <div
              ref={floatRef}
              className="pointer-events-none absolute left-0 top-0 z-40 p-[0.4%]"
              style={{ visibility: "hidden" }}
              aria-hidden="true"
            >
              <PixelPiece
                piece={dragging.piece}
                className="h-full w-full drop-shadow-[0_6px_0_rgb(0_0_0/0.45)]"
              />
            </div>
          )}

          {pendingPromotion && (
            <PromotionPicker
              color={moverColor}
              column={
                toDisplay(pendingPromotion.to[0], pendingPromotion.to[1])[0]
              }
              fromTop={
                toDisplay(pendingPromotion.to[0], pendingPromotion.to[1])[1] ===
                0
              }
              onPick={(p) => {
                const base = pendingPromotion.base.replace(/[+#]/g, "");
                playSan(
                  base.replace(/=[A-Z]/, `=${p}`),
                  pendingPromotion.animate,
                );
              }}
              onCancel={() => setPromotion(null)}
            />
          )}
        </div>
      </div>

      <div />
      <div
        className="grid grid-cols-8 font-pixel text-[0.5rem] text-muted sm:text-px-xs"
        aria-hidden="true"
      >
        {files.map((f) => (
          <span key={f} className="flex items-center justify-center">
            {f}
          </span>
        ))}
      </div>
    </div>
  );
}
