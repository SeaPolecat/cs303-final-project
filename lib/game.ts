// ==================================================================
// Dice Chess · lib/game.ts
// Part: shared types (front end <-> back end)
// Owner: Siyu (front end) + Alex (server)
//
// Shared TYPES and small BOARD HELPERS used by the UI and the server.
// These types are the contract between front end and back end:
// the server must return data in exactly these shapes.
// Chess rules live in lib/rules.ts (Wayne).
// ==================================================================

/* ---------- Types ---------- */

export type Color = "white" | "black";

// One square of the board: uppercase = white, lowercase = black, "." = empty
export type Cell = "K" | "Q" | "R" | "B" | "N" | "P" | "k" | "q" | "r" | "b" | "n" | "p" | ".";

// 8x8 board. Row 0 = rank 8, column 0 = file a.
export type Board = Cell[][];

// Result of one capture (dice duel)
export type Duel = {
    from: string;
    to: string;
    attacker: Color;
    attackerDice: number[];   // attacker rolls two and keeps the higher
    defenderDice: number[];   // defender rolls one
    winner: "attacker" | "defender" | "tie";
};

// One table in the lobby
export type Lobby = {
    id: string;
    name: string;
    host: string;             // host's player id
    hostName: string;         // host's display name
    createdAt: number;
    expiresAt: number;        // 300 s after createdAt
};

// Everything the game page needs to draw one match.
// DB: store one document per match with these fields
// (see INTEGRATION.md -> "Match document").
export type Match = {
    id: string;
    name: string;
    host: string;             // player id (from sign-in, lib/player.ts)
    hostName: string;         // display name
    join: string | null;      // second player's id (Alex's "player2")
    joinName: string | null;  // second player's display name
    white: string | null;     // player ids, set when someone joins
    black: string | null;
    status: "waiting" | "playing" | "finished";
    expiresAt: number;
    board: Board;
    turn: Color;
    moveNo: number;
    lastMove: [string, string] | null;
    lastDuel: Duel | null;
    winner: Color | null;
    endReason: "king" | "resign" | null;
    log: string[];
};

// Answer to a move, in the shape from Alex's plan doc
export type MoveResult = {
    State: "success" | "win" | "lose" | "error";
    turn: Color;
    Dice_host: number[];
    Dice_join: number[];
    Pieces_loc: string[];     // 8 strings, one per rank from 8 to 1, e.g. "rnbqkbnr"
    message?: string;
};

/* ---------- Board helpers ---------- */

export const START: string[] = [
    "rnbqkbnr",
    "pppppppp",
    "........",
    "........",
    "........",
    "........",
    "PPPPPPPP",
    "RNBQKBNR",
];

export const FILES = "abcdefgh";

export const PIECE_NAME: Record<string, string> = {
    K: "king",
    Q: "queen",
    R: "rook",
    B: "bishop",
    N: "knight",
    P: "pawn",
};

// "rnbqkbnr" strings <-> 8x8 matrix
export function toBoard(rows: string[]): Board {
    return rows.map((row) => row.split("") as Cell[]);
}

export function toRows(board: Board): string[] {
    return board.map((row) => row.join(""));
}

// (row, column) <-> "e4"
export function squareName(r: number, c: number): string {
    return FILES[c] + (8 - r);
}

export function parseSquare(name: string): [number, number] {
    return [8 - Number(name[1]), FILES.indexOf(name[0])];
}

// Which side a piece belongs to
export function colorOf(cell: Cell): Color | null {
    if (cell === ".") {
        return null;
    }
    return cell === cell.toUpperCase() ? "white" : "black";
}

// Display name of the player who has this colour ("—" while the seat is empty)
export function nameOf(match: Match, color: Color): string {
    const id = color === "white" ? match.white : match.black;

    if (id && id === match.host) {
        return match.hostName;
    }
    if (id && id === match.join) {
        return match.joinName ?? "—";
    }
    return "—";
}
