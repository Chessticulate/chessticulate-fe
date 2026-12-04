// Small monochrome pixel icons (drawn on a 9x9 grid, '#' = filled).

const ICONS = {
  sound: [
    ".........",
    "....#....",
    "...##..#.",
    "####.#..#",
    "#..#.#..#",
    "####.#..#",
    "...##..#.",
    "....#....",
    ".........",
  ],
  mute: [
    ".........",
    "....#....",
    "...##....",
    "####.#.#.",
    "#..#..#..",
    "####.#.#.",
    "...##....",
    "....#....",
    ".........",
  ],
  crt: [
    ".#.....#.",
    "..#...#..",
    "#########",
    "#.......#",
    "#.#.#.#.#",
    "#.......#",
    "#.#.#.#.#",
    "#########",
    ".##...##.",
  ],
  menu: [
    ".........",
    "#########",
    "#########",
    ".........",
    "#########",
    "#########",
    ".........",
    "#########",
    "#########",
  ],
  close: [
    "##.....##",
    "###...###",
    ".###.###.",
    "..#####..",
    "...###...",
    "..#####..",
    ".###.###.",
    "###...###",
    "##.....##",
  ],
  arrow: [
    "##.......",
    "####.....",
    "######...",
    "########.",
    "#########",
    "########.",
    "######...",
    "####.....",
    "##.......",
  ],
  flip: [
    "...#.....",
    "..##.....",
    ".#######.",
    "..##....#",
    "...#....#",
    "#....#...",
    "#....##..",
    ".#######.",
    ".....#...",
  ],
} as const;

export type IconName = keyof typeof ICONS;

export default function PixelIcon({
  name,
  className = "h-4 w-4",
}: {
  name: IconName;
  className?: string;
}) {
  const rows = ICONS[name];
  const rects: { x: number; y: number; w: number }[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      if (row[x] !== "#") {
        x++;
        continue;
      }
      let w = 1;
      while (row[x + w] === "#") w++;
      rects.push({ x, y, w });
      x += w;
    }
  });
  return (
    <svg
      viewBox="0 0 9 9"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
      focusable="false"
      fill="currentColor"
    >
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={1} />
      ))}
    </svg>
  );
}
