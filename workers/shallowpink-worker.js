// Shallowpink AI web worker.
//
// The worker is long-lived (see src/lib/engineWorker.ts): the engine's
// transposition table and the JIT-optimized search code are reused across
// moves. A search can't be interrupted from outside, so the page cancels one
// by terminating the worker and starting a new one.
//
// Protocol:
//   request:  { id: number, fenStr: string, states: Map | null,
//               level: "easy" | "medium" | "hard" | "max",
//               book?: Uint8Array | null   -- only needs to be sent once }
//   replies:  { id, info }                -- progress, after each search iteration
//             { id, move, info }          -- final move (SAN)
//             { id, error }

let enginePromise = null;
let bookLoaded = false;

function getEngine() {
  if (!enginePromise) enginePromise = loadEngine();
  return enginePromise;
}

async function loadEngine() {
  const mod = await import("shallowpink");
  const Chess = mod.default || mod;
  const engine = new Chess.Engine({ hashMB: 32 });
  // warm up the JIT so the first real search runs at full speed
  engine.search(
    "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
    {
      nodes: 30000,
      useBook: false,
    },
  );
  engine.newGame();
  return engine;
}

// start loading and warming up as soon as the worker is created
getEngine();

const toInfo = (r) => ({
  depth: r.depth,
  score: r.score,
  mate: r.mate,
  nodes: r.nodes,
  nps: r.nps,
  timeMs: r.timeMs,
  pv: r.pv,
  book: r.book,
});

self.onmessage = async ({ data }) => {
  const { id, fenStr, states, book, level } = data;
  try {
    const eng = await getEngine();
    if (book && !bookLoaded) {
      eng.setBook(book);
      bookLoaded = true;
    }
    const result = eng.search(fenStr, {
      level: level || "medium",
      history: states instanceof Map ? states : undefined,
      useBook: bookLoaded,
      onInfo: (r) => self.postMessage({ id, info: toInfo(r) }),
    });
    if (!result.move) {
      self.postMessage({ id, error: "no legal moves" });
      return;
    }
    self.postMessage({ id, move: result.move, info: toInfo(result) });
  } catch (error) {
    self.postMessage({
      id,
      error: error && error.message ? error.message : String(error),
    });
  }
};
