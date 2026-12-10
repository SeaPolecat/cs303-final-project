// ==================================================================
// Dice Chess · lib/logic.ts
// Part: game rules for one match (join, move, dice duel, resign)
// Owner: Wayne (chess logic)
//
// The game rules applied to ONE match object (create, join, move,
// resign). No storage here: lib/mock.ts keeps matches in memory,
// lib/matchStore.ts keeps them in MongoDB. Both call these functions,
// so the game behaves the same with or without a database.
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
import type { PlayerIdentity } from "@/lib/types/player";

// A table nobody joins closes after this many seconds
export const LOBBY_SECONDS = 300;

// Answer for actions that either work or explain why not
export type Created = { id: string } | { error: string };

/* ---------- Lobby ---------- */

// Waiting table that has run out of time
export function isExpired(match: Match, now: number): boolean {
    return match.status === "waiting" && match.expiresAt < now;
}

// The short version of a match shown in the lobby
export function toLobby(match: Match): Lobby {
    return {
        id: match.id,
        name: match.name,
        host: match.host,
        hostName: match.hostName ?? match.host,
        createdAt: match.expiresAt - LOBBY_SECONDS * 1000,
        expiresAt: match.expiresAt,
    };
}

// Check the names and build a new waiting match (or say what is wrong)
export function newMatch(name: string, host: PlayerIdentity): Match | { error: string } {
    const tableName = name.trim().toLowerCase();

    if (!/^[a-z0-9-]{1,24}$/.test(tableName)) {
        return { error: "Letters, numbers and - only (max 24)." };
    }

    return {
        id: tableName,
        name: tableName,
        host: host.id,
        hostName: host.name,
        join: null,
        joinName: null,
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
    };
}

// Second player joins. Changes the match and returns the answer for the UI.
// Colours are random.
export function joinMatch(match: Match | null, player: PlayerIdentity): Created {
    if (!match || match.status === "finished") {
        return { error: "This table was closed." };
    }

    // The host opening their own table, or a player coming back
    if (match.host === player.id) {
        return { id: match.id };
    }
    if (match.status === "playing") {
        return match.join === player.id ? { id: match.id } : { error: "Someone else joined first." };
    }

    const hostIsWhite = Math.random() < 0.5;

    match.join = player.id;
    match.joinName = player.name;
    match.white = hostIsWhite ? match.host : player.id;
    match.black = hostIsWhite ? player.id : match.host;
    match.status = "playing";

    return { id: match.id };
}

/* ---------- Game ---------- */

// Which colour a player (by id) has in a match
function colorFor(match: Match, player: string): Color | null {
    if (match.white === player) {
        return "white";
    }
    if (match.black === player) {
        return "black";
    }
    return null;
}

// Answer when the match doesn't exist
export const NOT_FOUND: MoveResult = {
    State: "error",
    turn: "white",
    Dice_host: [],
    Dice_join: [],
    Pieces_loc: [],
    message: "Match not found.",
};

// Build the answer in Alex's shape: { turn, State, Dice_host, Dice_join, Pieces_loc }
export function result(match: Match, State: MoveResult["State"], message?: string): MoveResult {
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

// Player moves a piece: { Cur_loc, Move_loc }.
// Changes the match only when the move is allowed (State is not "error").
export function applyMove(match: Match, playerId: string, Cur_loc: string, Move_loc: string): MoveResult {
    // Check that this player may move this piece to that square
    const me = colorFor(match, playerId);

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

// Player gives up: the other side wins. Returns false if nothing changed.
export function resignMatch(match: Match | null, playerId: string): boolean {
    const me = match ? colorFor(match, playerId) : null;

    if (!match || !me || match.status !== "playing") {
        return false;
    }

    match.status = "finished";
    match.endReason = "resign";
    match.winner = me === "white" ? "black" : "white";
    return true;
}
