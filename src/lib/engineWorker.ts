// Client side of the Shallowpink web worker (workers/shallowpink-worker.js).
//
// One worker is kept alive for the whole session so the engine's hash table
// and JIT warm-up carry over between moves. A running search can only be
// stopped by terminating the worker; the next request starts a fresh one.

export type SearchInfo = {
  depth?: number;
  score?: number; // centipawns, from the engine's (side to move's) point of view
  mate?: number | null; // moves to mate (negative: getting mated)
  nodes?: number;
  nps?: number;
  timeMs?: number;
  pv?: string[];
  book?: boolean;
};

export type Level = "easy" | "medium" | "hard" | "max";

type Reply = { id: number; move?: string; info?: SearchInfo; error?: string };

type Request = {
  fen: string;
  states: Map<number, number> | null | undefined;
  book: Uint8Array | null | undefined;
  level: Level;
  onInfo?: (info: SearchInfo) => void;
  onMove: (move: string, info?: SearchInfo) => void;
  onError: (error: string) => void;
};

let worker: Worker | null = null;
let bookSent = false;
let nextId = 1;
let active: { id: number; req: Request } | null = null;

function createWorker(): Worker {
  const w = new Worker(
    new URL("../../workers/shallowpink-worker.js", import.meta.url),
  );
  bookSent = false;
  w.onmessage = ({ data }: MessageEvent<Reply>) => {
    if (!active || data.id !== active.id) return; // stale reply
    const { req } = active;
    if (data.error) {
      active = null;
      req.onError(data.error);
    } else if (data.move) {
      active = null;
      req.onMove(data.move, data.info);
    } else if (data.info) {
      req.onInfo?.(data.info);
    }
  };
  w.onerror = (e) => {
    const req = active?.req;
    active = null;
    worker = null;
    w.terminate();
    req?.onError(e.message || "worker crashed");
  };
  return w;
}

/** Start the worker early (e.g. when the CPU screen opens) so it's warm by the first move. */
export function prewarmEngine() {
  if (typeof Worker === "undefined") return;
  if (!worker) worker = createWorker();
}

/**
 * Ask the engine for a move. Returns a cancel function; cancelling a search
 * that is still running terminates the worker.
 */
export function requestMove(req: Request): () => void {
  if (active) cancelSearch();
  if (!worker) worker = createWorker();
  const id = nextId++;
  active = { id, req };
  const msg: Record<string, unknown> = {
    id,
    fenStr: req.fen,
    states: req.states ?? null,
    level: req.level,
  };
  if (req.book && !bookSent) {
    msg.book = req.book;
    bookSent = true;
  }
  worker.postMessage(msg);
  return () => {
    if (active?.id === id) cancelSearch();
  };
}

function cancelSearch() {
  active = null;
  worker?.terminate();
  worker = null;
}
