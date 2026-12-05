// ==================================================================
// Dice Chess · lib/mock.ts
// Written by Siyu (front end). TEMPORARY.
//
// An in-memory fake of the server so the UI can be played locally
// without MongoDB (open two browser windows with two names).
// Data is lost when the dev server restarts.
//
// lib/api.ts calls these functions. When the real database is ready,
// api.ts stops calling them and this file can be deleted.
// The logic here (validation, duel, promotion, king check) is also a
// working reference for how the real server should behave.
// ==================================================================

import {
    Board,
    Color,
    Lobby,
    Match,
    MoveResult,
    PIECE_NAME,
    START,
    colorOf,
    parseSquare,
    toBoard,
    toRows,
} from "@/lib/game";
import { legalMoves, rollDuel } from "@/lib/rules";

const LOBBY_SECONDS = 300;

/* ---------- Mock storage (lives as long as the dev server) ---------- */

type Store = {
    matches: Map<string, Match>;
};

const globalStore = globalThis as unknown as { diceChess?: Store };

if (!globalStore.diceChess) {
    globalStore.diceChess = { matches: new Map() };
}

const store = globalStore.diceChess;

// Remove tables nobody joined within 5 minutes
function removeExpired() {
    const now = Date.now();
    for (const [id, match] of store.matches) {
        if (match.status === "waiting" && match.expiresAt < now) {
            store.matches.delete(id);
        }
    }
}

/* ---------- Lobby ---------- */

// Every table still waiting for a second player
export function listLobbies(): Lobby[] {
    removeExpired();

    const waiting = [...store.matches.values()].filter((m) => m.status === "waiting");

    return waiting
        .map((m) => ({
            id: m.id,
            name: m.name,
            host: m.host,
            createdAt: m.expiresAt - LOBBY_SECONDS * 1000,
            expiresAt: m.expiresAt,
        }))
        .sort((a, b) => a.expiresAt - b.expiresAt);
}

// Host creates a table: { host_id }
export function createLobby(name: string, host: string): { id: string } | { error: string } {
    const tableName = name.trim().toLowerCase();
    const hostName = host.trim();

    if (!hostName) {
        return { error: "Pick a player name first." };
    }

    if (!/^[a-z0-9-]{1,24}$/.test(tableName)) {
        return { error: "Letters, numbers and - only (max 24)." };
    }

    removeExpired();

    const taken = [...store.matches.values()].some((m) => m.name === tableName && m.status !== "finished");
    if (taken) {
        return { error: "That table name is taken." };
    }

    store.matches.set(tableName, {
        id: tableName,
        name: tableName,
        host: hostName,
        join: null,
        white: null,
        black: null,
        status: "waiting",
        expiresAt: Date.now() + LOBBY_SECONDS * 1000,
        board: toBoard(START),
        turn: "white",
        moveNo: 0,
        lastMove: null,
        lastDuel: null,
        winner: null,
        endReason: null,
        log: [],
    });

    return { id: tableName };
}

// Host closes a table before anyone joins
export function cancelLobby(id: string, host: string): void {
    const match = store.matches.get(id);

    if (match && match.status === "waiting" && match.host === host) {
        store.matches.delete(id);
    }
}

// Second player joins: { host_id, join_id }. Colours are random.
export function joinLobby(id: string, player: string): { id: string } | { error: string } {
    removeExpired();

    const match = store.matches.get(id);

    if (!match || match.status === "finished") {
        return { error: "This table was closed." };
    }

    // The host opening their own table, or a player coming back
    if (match.host === player) {
        return { id };
    }
    if (match.status === "playing") {
        return match.join === player ? { id } : { error: "Someone else joined first." };
    }

    const hostIsWhite = Math.random() < 0.5;

    match.join = player;
    match.white = hostIsWhite ? match.host : player;
    match.black = hostIsWhite ? player : match.host;
    match.status = "playing";

    return { id };
}

/* ---------- Game ---------- */

// Full match state; the game page asks for it every second
export function getMatch(id: string): Match | null {
    removeExpired();
    return store.matches.get(id) ?? null;
}

// Which colour a player has in a match
function colorFor(match: Match, player: string): Color | null {
    if (match.white === player) {
        return "white";
    }
    if (match.black === player) {
        return "black";
    }
    return null;
}

// Build the answer in Alex's shape: { turn, State, Dice_host, Dice_join, Pieces_loc }
function result(match: Match, State: MoveResult["State"], message?: string): MoveResult {
    const duel = match.lastDuel;

    // Dice of the last duel, sorted into host / joiner
    let Dice_host: number[] = [];
    let Dice_join: number[] = [];

    if (duel) {
        const hostIsWhite = match.white === match.host;
        const hostAttacked = (duel.attacker === "white") === hostIsWhite;

        Dice_host = hostAttacked ? duel.attackerDice : duel.defenderDice;
        Dice_join = hostAttacked ? duel.defenderDice : duel.attackerDice;
    }

    return {
        State,
        turn: match.turn,
        Dice_host,
        Dice_join,
        Pieces_loc: toRows(match.board),
        message,
    };
}

// Player sends a move: { Cur_loc, Move_loc }
export function sendMove(id: string, player: string, Cur_loc: string, Move_loc: string): MoveResult {
    const match = store.matches.get(id);

    if (!match) {
        return {
            State: "error",
            turn: "white",
            Dice_host: [],
            Dice_join: [],
            Pieces_loc: [],
            message: "Match not found.",
        };
    }

    // Check that this player may move this piece to that square
    const me = colorFor(match, player);

    if (match.status !== "playing" || !me) {
        return result(match, "error", "You can't move in this match.");
    }
    if (match.turn !== me) {
        return result(match, "error", "Not your turn.");
    }

    const [fromRow, fromCol] = parseSquare(Cur_loc);
    const [toRow, toCol] = parseSquare(Move_loc);
    const piece = match.board[fromRow]?.[fromCol];

    if (!piece || colorOf(piece) !== me) {
        return result(match, "error", "That's not your piece.");
    }
    if (!legalMoves(match.board, Cur_loc).includes(Move_loc)) {
        return result(match, "error", `That ${PIECE_NAME[piece.toUpperCase()]} can't go to ${Move_loc}.`);
    }

    // Copy the board, then apply the move
    const board: Board = match.board.map((row) => [...row]);
    const target = board[toRow][toCol];

    // Pawn on the last rank becomes a queen
    const promote = (p: typeof piece) => {
        if (p === "P" && toRow === 0) {
            return "Q";
        }
        if (p === "p" && toRow === 7) {
            return "q";
        }
        return p;
    };

    let note = `${Cur_loc}-${Move_loc}`;
    match.lastDuel = null;

    if (target !== ".") {
        // Capture -> dice duel
        const duel = rollDuel();
        match.lastDuel = { from: Cur_loc, to: Move_loc, attacker: me, ...duel };

        if (duel.winner === "attacker") {
            board[toRow][toCol] = promote(piece);
            board[fromRow][fromCol] = ".";
            note = `${Cur_loc}x${Move_loc} ⚄ won`;
        } else if (duel.winner === "defender") {
            board[fromRow][fromCol] = ".";
            note = `${Cur_loc}x${Move_loc} ⚄ lost`;
        } else {
            note = `${Cur_loc}x${Move_loc} ⚄ tie`;
        }
    } else {
        // Normal move
        board[toRow][toCol] = promote(piece);
        board[fromRow][fromCol] = ".";
    }

    match.board = board;
    match.moveNo += 1;
    match.lastMove = [Cur_loc, Move_loc];
    match.log = [...match.log, note];
    match.turn = me === "white" ? "black" : "white";

    // A missing king ends the game
    const pieces = toRows(board).join("");

    if (!pieces.includes("K") || !pieces.includes("k")) {
        match.status = "finished";
        match.endReason = "king";
        match.winner = pieces.includes("K") ? "white" : "black";
        return result(match, match.winner === me ? "win" : "lose");
    }

    return result(match, "success");
}

// Player gives up: the other side wins
export function resign(id: string, player: string): void {
    const match = store.matches.get(id);
    const me = match ? colorFor(match, player) : null;

    if (!match || !me || match.status !== "playing") {
        return;
    }

    match.status = "finished";
    match.endReason = "resign";
    match.winner = me === "white" ? "black" : "white";
}
