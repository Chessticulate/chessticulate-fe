export type NavTab =
  | "home"
  | "profile"
  | "sandbox"
  | "shallowpink"
  | "challenges"
  | "active"
  | "invitations"
  | "completed";

export type GameTab = "play" | "active games";

export type Color = "white" | "black";

export type Difficulty = "easy" | "medium" | "hard" | "max";

/** Squares as shallowpink reports them: [x, y], x = file (a=0), y = 0 at rank 8. */
export type LastMove = {
  orig: number[];
  dest: number[];
};

export type ShallowpinkData = {
  fen: string;
  states: Map<number, number>;
  move_hist: string[];
  status: string;

  // UI
  // looks redundant, but perspective and currentTeam are separately maintained
  perspective: Color;
  currentTeam: Color;
  lastMove: LastMove | null;
};

export const InitShallowpinkState = (): ShallowpinkData => ({
  fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
  states: new Map(),
  move_hist: [],
  status: "",
  perspective: "white",
  currentTeam: "white",
  lastMove: null,
});

export type UserData = {
  name: string;
  wins: number;
  draws: number;
  losses: number;
};

export type GameData = {
  id: number;
  white: number;
  black: number;
  white_username: string;
  black_username: string;
  perspective: Color;
  whomst: number;
  winner: number;
  fen: string;
  states: Map<number, number>;
  status: string;
  move_hist: string[];
  is_active?: boolean;
  result?: string | null;

  // client-only
  lastMove?: LastMove | null;
};

export type InvitationData = {
  id: number;
  white_username: string;
  black_username: string;
};

export type LoginSignupError = {
  show: boolean;
  message: string;
};

export interface Jwt {
  exp: number;
  user_name: string;
  user_id: number;
}

export type ChallengeData = {
  id: number;
  requester_username: string;
};
