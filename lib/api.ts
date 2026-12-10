"use server";

// ==================================================================
// Dice Chess · lib/api.ts
// Part: server functions (front end <-> back end)
// Owner: Alex (server). The front end (Siyu) only calls these functions.
//
// THE PORT BETWEEN FRONT END AND BACK END.
// The front end calls ONLY these functions. Each one is a Server
// Action ("use server"): the UI calls it like a normal async function
// and Next.js sends the request to the server for us.
//
// Where the matches are kept:
//   MONGO_URI set (Vercel, or .env.local) -> MongoDB, lib/matchStore.ts
//   MONGO_URI not set (quick local test)  -> memory,  lib/mock.ts
// Both use the same game rules (lib/logic.ts).
//
// To change how the back end works:
//   1. Change lib/matchStore.ts (or replace a `storage().xxx(...)` line).
//   2. Keep the function name, the arguments and the return type.
//   3. Return plain objects (no MongoDB ObjectId / _id), because
//      Server Actions can only send plain JSON to the browser.
//
// Who is calling: getPlayer() from lib/player.ts (Ethan's sign-in),
// read from the session cookie on the server, never sent by the browser.
//
// Owners:  Alex    -> lobby + match + move functions (server/client)
//          Ethan   -> database collection + who the player is (auth)
//          Wayne   -> rules used inside sendMove (lib/rules.ts)
// Full description with examples: INTEGRATION.md
// ==================================================================

import { Lobby, Match, MoveResult } from "@/lib/game";
import { NOT_FOUND } from "@/lib/logic";
import * as mock from "@/lib/mock";
import * as mongo from "@/lib/matchStore";
import { getPlayer } from "@/lib/player";

// MongoDB when MONGO_URI is set, memory otherwise
function storage() {
    return process.env.MONGO_URI ? mongo : mock;
}

// Answer for actions that either work or explain why not
type Created = { id: string } | { error: string };

// Shown when the sign-in cookie is missing or expired
const SIGN_IN_AGAIN = "Please sign in again.";

/* ---------- Lobby ---------- */

/**
 * Server clock in milliseconds.
 * The lobby uses it so the first countdown on the server and in the
 * browser match (no hydration warning).
 *
 * Owner: done, no change needed.
 */
export async function serverTime(): Promise<number> {
    return Date.now();
}

/**
 * All tables still waiting for a second player, closing soonest first.
 * Tables older than 300 s must not be returned (and may be deleted).
 *
 * Used by: app/page.tsx (first load), LobbyClient (every 10 s)
 * Owner:   Alex / Ethan
 * DB:      find matches with status "waiting" and expiresAt > now,
 *          then map each one to a Lobby (id, name, host, createdAt, expiresAt).
 */
export async function listLobbies(): Promise<Lobby[]> {
    return storage().listLobbies();
}

/**
 * Host creates a table. Alex's plan: { host_id }.
 *
 * @param name  table name typed by the host. Rule: /^[a-z0-9-]{1,24}$/
 *              after trim + lowercase. Also used as the match id (URL).
 * The host is the signed-in player (Ethan's getPlayer()), not sent by the browser.
 * @returns     { id } on success -> UI opens /play/<id>
 *              { error } shown under the form, e.g.
 *              "That table name is taken."
 *
 * Used by: components/lobby/CreateTable.tsx
 * Owner:   Alex / Ethan
 * DB:      insert a new Match document (status "waiting",
 *          expiresAt = now + 300 s, starting board, turn "white").
 */
export async function createLobby(name: string): Promise<Created> {
    const player = await getPlayer();

    if (!player) {
        return { error: SIGN_IN_AGAIN };
    }

    return storage().createLobby(name, player);
}

/**
 * Host removes their own table before anyone joins.
 * Do nothing if the table is already playing or the caller is not the host.
 *
 * Used by: GameKeys "cancel table"
 * Owner:   Alex / Ethan
 * DB:      delete the match if status "waiting" and host matches.
 */
export async function cancelLobby(id: string): Promise<void> {
    const player = await getPlayer();

    if (player) {
        await storage().cancelLobby(id, player.id);
    }
}

/**
 * Second player joins. Alex's plan: { host_id, join_id }.
 * Colours are random. The host (or the joiner coming back) just gets { id }.
 *
 * @returns { id } -> UI opens /play/<id>
 *          { error } e.g. "Someone else joined first."
 *
 * Used by: LobbyClient (table cell), GameClient (join button on the table page)
 * Owner:   Alex / Ethan
 * DB:      set join, white, black, status "playing" in ONE update,
 *          only if status is still "waiting" (so two people can't both join).
 */
export async function joinLobby(id: string): Promise<Created> {
    const player = await getPlayer();

    if (!player) {
        return { error: SIGN_IN_AGAIN };
    }

    return storage().joinLobby(id, player);
}

/* ---------- Game ---------- */

/**
 * Full state of one match, or null if it doesn't exist.
 * The game page calls this EVERY SECOND (polling) to see the
 * opponent's move, so keep it a single quick read.
 *
 * Used by: components/game/GameClient.tsx
 * Owner:   Alex / Ethan
 * DB:      findOne by id, return it as a Match (without _id).
 */
export async function getMatch(id: string): Promise<Match | null> {
    return storage().getMatch(id);
}

/**
 * Player moves a piece. Alex's plan: { Cur_loc, Move_loc }.
 *
 * The server must:
 *   1. check it's this player's turn and their piece
 *   2. check the move with legalMoves() from lib/rules.ts
 *   3. if the target square has a piece -> rollDuel() and apply the result
 *   4. pawn on the last rank -> queen
 *   5. save board, turn, moveNo, lastMove, lastDuel, log
 *   6. a missing king -> status "finished", winner, endReason "king"
 *
 * @returns MoveResult { State, turn, Dice_host, Dice_join, Pieces_loc, message? }
 *          State "error" + message -> UI shows "ILLEGAL MOVE" and the message.
 *
 * Used by: components/game/GameClient.tsx
 * Owner:   Alex (logic) + Wayne (rules) + Ethan (save)
 * Game rules for a move: applyMove() in lib/logic.ts
 */
export async function sendMove(id: string, Cur_loc: string, Move_loc: string): Promise<MoveResult> {
    const player = await getPlayer();

    if (!player) {
        return { ...NOT_FOUND, message: SIGN_IN_AGAIN };
    }

    return storage().sendMove(id, player.id, Cur_loc, Move_loc);
}

/**
 * Player gives up; the other colour wins (endReason "resign").
 * Do nothing if the match isn't being played or the caller isn't a player.
 *
 * Used by: GameKeys "resign" (after the second click)
 * Owner:   Alex / Ethan
 */
export async function resign(id: string): Promise<void> {
    const player = await getPlayer();

    if (player) {
        await storage().resign(id, player.id);
    }
}
