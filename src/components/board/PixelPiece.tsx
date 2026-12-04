import { memo } from "react";

// Original 16x16 pixel-art chess pieces, drawn on a grid and rendered as SVG
// rects with crisp edges. Legend: K = outline, F = fill, H = highlight, S = shade.

const SPRITES: Record<string, string[]> = {
  p: [
    "................",
    "................",
    "................",
    "................",
    "......KKKK......",
    ".....KHFFSK.....",
    ".....KFFFSK.....",
    "......KFSK......",
    ".....KKFSKK.....",
    "......KFSK......",
    ".....KFFFSK.....",
    "....KHFFFFSK....",
    "...KKKKKKKKKK...",
    "...KHFFFFFFSK...",
    "...KKKKKKKKKK...",
    "................",
  ],
  r: [
    "................",
    "................",
    "................",
    "..KKK.KKKK.KKK..",
    "..KHK.KFFK.KSK..",
    "..KFKKKFFKKKSK..",
    "..KHFFFFFFFFSK..",
    "..KKKKKKKKKKKK..",
    "....KHFFFFSK....",
    "....KFFFFFSK....",
    "....KFFFFFSK....",
    "...KKKKKKKKKK...",
    "..KHFFFFFFFFSK..",
    "..KFFFFFFFFFSK..",
    "..KKKKKKKKKKKK..",
    "................",
  ],
  n: [
    "................",
    "................",
    ".......K.K......",
    "......KFKFK.....",
    ".....KHFFFFK....",
    "....KFFKFFFSK...",
    "...KHFFFFFFFSK..",
    "..KFFFFFFFFFSK..",
    "..KHFFKKFFFFSK..",
    "...KKK.KFFFFSK..",
    "......KFFFFFSK..",
    ".....KHFFFFFSK..",
    "..KKKKKKKKKKKK..",
    "..KHFFFFFFFFSK..",
    "..KKKKKKKKKKKK..",
    "................",
  ],
  b: [
    "................",
    ".......KK.......",
    "......KHSK......",
    ".......KK.......",
    "......KFFK......",
    ".....KHFKSK.....",
    "....KHFKFFSK....",
    "....KFKFFFSK....",
    "....KFFFFFSK....",
    ".....KFFFSK.....",
    "......KKKK......",
    ".....KHFFSK.....",
    "...KKKKKKKKKK...",
    "...KHFFFFFFSK...",
    "...KKKKKKKKKK...",
    "................",
  ],
  q: [
    "................",
    "................",
    "..K...K..K...K..",
    ".KHK.KHKKFK.KSK.",
    "..KFKKFFFFKKSK..",
    "..KHFFFFFFFFSK..",
    "...KHFFFFFFSK...",
    "...KFFFFFFFSK...",
    "....KFFFFFSK....",
    "....KKKKKKKK....",
    ".....KHFFSK.....",
    "....KHFFFFSK....",
    "...KKKKKKKKKK...",
    "...KHFFFFFFSK...",
    "...KKKKKKKKKK...",
    "................",
  ],
  k: [
    ".......KK.......",
    "......KHSK......",
    ".....KKFSKK.....",
    ".....KHFFSK.....",
    ".....KKFSKK.....",
    "..KKK.KFSK.KKK..",
    ".KHFFKKKKKKFFSK.",
    ".KHFFFFFFFFFFSK.",
    ".KFFFFFFFFFFFSK.",
    "..KFFFFFFFFFSK..",
    "...KFFFFFFFSK...",
    "....KKKKKKKK....",
    "...KHFFFFFFSK...",
    "...KFFFFFFFSK...",
    "...KKKKKKKKKK...",
    "................",
  ],
};

// White: warm cream with cyan shading. Black: ink with hot-pink glints.
const PALETTES = {
  white: { K: "#140b20", F: "#f7f1ff", H: "#ffffff", S: "#8fd3e6" },
  black: { K: "#05030a", F: "#2b1d40", H: "#ff4fae", S: "#140c22" },
} as const;

type Rect = { x: number; y: number; w: number; c: string };

// merge horizontal runs of the same color to keep the DOM small
function toRects(rows: string[], palette: Record<string, string>): Rect[] {
  const rects: Rect[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === ".") {
        x++;
        continue;
      }
      let w = 1;
      while (row[x + w] === ch) w++;
      rects.push({ x, y, w, c: palette[ch] });
      x += w;
    }
  });
  return rects;
}

const CACHE: Record<string, Rect[]> = {};
for (const type of Object.keys(SPRITES)) {
  CACHE[type.toUpperCase()] = toRects(SPRITES[type], PALETTES.white);
  CACHE[type] = toRects(SPRITES[type], PALETTES.black);
}

const NAMES: Record<string, string> = {
  p: "pawn",
  n: "knight",
  b: "bishop",
  r: "rook",
  q: "queen",
  k: "king",
};

export function pieceLabel(fenChar: string) {
  const color = fenChar === fenChar.toUpperCase() ? "white" : "black";
  return `${color} ${NAMES[fenChar.toLowerCase()]}`;
}

type Props = {
  /** FEN letter: uppercase = white, lowercase = black */
  piece: string;
  className?: string;
  title?: string;
};

function PixelPiece({ piece, className, title }: Props) {
  const rects = CACHE[piece];
  if (!rects) return null;
  return (
    <svg
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={1} fill={r.c} />
      ))}
    </svg>
  );
}

export default memo(PixelPiece);
