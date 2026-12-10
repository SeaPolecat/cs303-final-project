// ==================================================================
// Dice Chess · lib/mock.ts
// Part: test storage without a database
// Owner: Alex (server)
//
// Keeps matches IN MEMORY, so the game runs locally without a
// database (open two browser windows with two names).
// Data is lost when the dev server restarts.
// lib/api.ts uses this when MONGO_URI is not set;
// with MONGO_URI it uses lib/matchStore.ts (MongoDB) instead.
// The game rules themselves are in lib/logic.ts.
// ==================================================================

import { Lobby, Match, MoveResult } from "@/lib/game";
import type { PlayerIdentity } from "@/lib/types/player";
import { Created, NOT_FOUND, applyMove, isExpired, joinMatch, newMatch, resignMatch, toLobby } from "@/lib/logic";

/* ---------- Memory storage (lives as long as the dev server) ---------- */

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
        if (isExpired(match, now)) {
            store.matches.delete(id);
        }
    }
}

/* ---------- Lobby ---------- */

// Every table still waiting for a second player, closing soonest first
export function listLobbies(): Lobby[] {
    removeExpired();

    return [...store.matches.values()]
        .filter((m) => m.status === "waiting")
        .map(toLobby)
        .sort((a, b) => a.expiresAt - b.expiresAt);
}

// Host creates a table
export function createLobby(name: string, host: PlayerIdentity): Created {
    const match = newMatch(name, host);

    if ("error" in match) {
        return match;
    }

    removeExpired();

    // A finished table's name can be used again
    const old = store.matches.get(match.id);
    if (old && old.status !== "finished") {
        return { error: "That table name is taken." };
    }

    store.matches.set(match.id, match);
    return { id: match.id };
}

// Host closes a table before anyone joins
export function cancelLobby(id: string, hostId: string): void {
    const match = store.matches.get(id);

    if (match && match.status === "waiting" && match.host === hostId) {
        store.matches.delete(id);
    }
}

// Second player joins
export function joinLobby(id: string, player: PlayerIdentity): Created {
    removeExpired();
    return joinMatch(store.matches.get(id) ?? null, player);
}

/* ---------- Game ---------- */

// Full match state; the game page asks for it every second
export function getMatch(id: string): Match | null {
    removeExpired();
    return store.matches.get(id) ?? null;
}

// Player moves a piece
export function sendMove(id: string, playerId: string, Cur_loc: string, Move_loc: string): MoveResult {
    const match = store.matches.get(id);
    return match ? applyMove(match, playerId, Cur_loc, Move_loc) : NOT_FOUND;
}

// Player gives up
export function resign(id: string, playerId: string): void {
    resignMatch(store.matches.get(id) ?? null, playerId);
}
