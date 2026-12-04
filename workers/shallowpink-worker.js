// Shallowpink AI web worker.
//
// Protocol (the UI in src/components/modes/CpuMode.tsx codes against this):
//   request:  { fenStr: string, states: Map<number, number>, book: Uint8Array | null,
//               level: "easy" | "medium" | "hard" | "max" }
//   response: { move: string /* SAN */, info?: { depth, score, nodes, timeMs } }
//             | { info }   -- optional progress report, may be sent any number of times
//             | { error: string }
// The UI terminates the worker once it has a move (or when the position changes).

const DEPTH_BY_LEVEL = { easy: 1, medium: 2, hard: 3, max: 4 };

self.onmessage = async ({ data: { fenStr, states, book, level } }) => {
  try {
    const shallowpinkModule = await import("shallowpink");
    const Shallowpink = shallowpinkModule.default || shallowpinkModule;
    const chess = new Shallowpink(fenStr, states, book);
    const depth = DEPTH_BY_LEVEL[level] ?? DEPTH_BY_LEVEL.medium;
    const start = Date.now();
    const move = chess.suggestMove(depth);
    self.postMessage({ move, info: { depth, timeMs: Date.now() - start } });
  } catch (error) {
    self.postMessage({ error: error.message });
  }
};
