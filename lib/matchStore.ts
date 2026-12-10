// ==================================================================
// Dice Chess · lib/matchStore.ts
// Part: saving matches in MongoDB
// Owner: Alex (server) · database: Ethan
//
// Keeps matches in MONGODB. Same functions as lib/mock.ts, same game
// rules (lib/logic.ts); only the storage is different.
// lib/api.ts uses this file when MONGO_URI is set.
//
// Two people can act at the same moment, so every write only goes
// through if the match is still in the state we read:
//   join  -> only while status is still "waiting"
//   move  -> only while moveNo is still the number we read
// ==================================================================

import { MongoServerError } from "mongodb";
import { Lobby, Match, MoveResult } from "@/lib/game";
import { Created, NOT_FOUND, applyMove, joinMatch, newMatch, resignMatch, result, toLobby } from "@/lib/logic";
import { getMatches } from "@/lib/mongo";
import type { PlayerIdentity } from "@/lib/types/player";

// Read without MongoDB's _id: Server Actions can only send plain objects
const NO_ID = { projection: { _id: 0 } } as const;

// Error code MongoDB uses when a unique index rejects a duplicate
const DUPLICATE_KEY = 11000;

// Remove tables nobody joined within 5 minutes
async function removeExpired() {
    const matches = await getMatches();
    await matches.deleteMany({ status: "waiting", expiresAt: { $lt: Date.now() } });
}

// One match by id (expired waiting tables count as gone)
async function findMatch(id: string): Promise<Match | null> {
    const matches = await getMatches();
    const match = await matches.findOne({ id }, NO_ID);

    if (match && match.status === "waiting" && match.expiresAt < Date.now()) {
        await matches.deleteOne({ id, status: "waiting" });
        return null;
    }

    return match;
}

/* ---------- Lobby ---------- */

// Every table still waiting for a second player, closing soonest first
export async function listLobbies(): Promise<Lobby[]> {
    await removeExpired();

    const matches = await getMatches();
    const waiting = await matches.find({ status: "waiting" }, NO_ID).sort({ expiresAt: 1 }).toArray();

    return waiting.map(toLobby);
}

// Host creates a table
export async function createLobby(name: string, host: PlayerIdentity): Promise<Created> {
    const match = newMatch(name, host);

    if ("error" in match) {
        return match;
    }

    const matches = await getMatches();

    // The table name is the id, so MongoDB itself rejects a second table with the same name
    await matches.createIndex({ id: 1 }, { unique: true });

    // A finished (or expired) table's name can be used again
    await removeExpired();
    await matches.deleteOne({ id: match.id, status: "finished" });

    try {
        await matches.insertOne({ ...match });
    } catch (error) {
        if (error instanceof MongoServerError && error.code === DUPLICATE_KEY) {
            return { error: "That table name is taken." };
        }
        throw error;
    }

    return { id: match.id };
}

// Host closes a table before anyone joins
export async function cancelLobby(id: string, hostId: string): Promise<void> {
    const matches = await getMatches();
    await matches.deleteOne({ id, status: "waiting", host: hostId });
}

// Second player joins
export async function joinLobby(id: string, player: PlayerIdentity): Promise<Created> {
    const match = await findMatch(id);
    const answer = joinMatch(match, player);

    // Nothing to save: an error, the host, or a returning player
    if ("error" in answer || !match || match.status !== "playing" || match.join !== player.id) {
        return answer;
    }

    // Save only if the table is still waiting (someone may have joined a moment ago)
    const matches = await getMatches();
    const saved = await matches.updateOne(
        { id, status: "waiting" },
        { $set: { join: match.join, joinName: match.joinName, white: match.white, black: match.black, status: "playing" } },
    );

    if (saved.matchedCount === 0) {
        return joinMatch(await findMatch(id), player);
    }

    return answer;
}

/* ---------- Game ---------- */

// Full match state; the game page asks for it every second
export async function getMatch(id: string): Promise<Match | null> {
    return findMatch(id);
}

// Player moves a piece
export async function sendMove(id: string, playerId: string, Cur_loc: string, Move_loc: string): Promise<MoveResult> {
    const match = await findMatch(id);

    if (!match) {
        return NOT_FOUND;
    }

    const readMoveNo = match.moveNo;
    const answer = applyMove(match, playerId, Cur_loc, Move_loc);

    if (answer.State === "error") {
        return answer;
    }

    // Save the whole match in one write, only if nobody moved since we read it
    const matches = await getMatches();
    const saved = await matches.replaceOne({ id, moveNo: readMoveNo }, match);

    if (saved.matchedCount === 0) {
        const latest = await findMatch(id);
        return latest ? result(latest, "error", "The board changed. Try again.") : NOT_FOUND;
    }

    return answer;
}

// Player gives up
export async function resign(id: string, playerId: string): Promise<void> {
    const match = await findMatch(id);

    if (!resignMatch(match, playerId) || !match) {
        return;
    }

    const matches = await getMatches();
    await matches.updateOne(
        { id, status: "playing" },
        { $set: { status: match.status, endReason: match.endReason, winner: match.winner } },
    );
}
