// ==================================================================
// Dice Chess · lib/mongo.ts
// Part: MongoDB connection
// Owner: Ethan (database)
//
// MongoDB connection (same pattern as db.ts from lecture / MP5).
// The address comes from the MONGO_URI environment variable:
// .env.local on your computer, Project Settings on Vercel.
// Never put the address in the code or in git.
// ==================================================================

import { Collection, Db, MongoClient } from "mongodb";
import { Match } from "@/lib/game";
import {User} from "@/lib/types/user";

const DB_NAME = "chess-database";
export const MATCHES_COLLECTION = "matches";
export const USERS_COLLECTION = "users";

// Keep one client for the whole server, also across hot reloads in dev
const cache = globalThis as unknown as { diceChessDb?: Promise<Db> };

// Open the connection once, then reuse it
function connect(): Promise<Db> {
    if (!cache.diceChessDb) {
        const uri = process.env.MONGO_URI;

        if (!uri) {
            throw new Error("MONGO_URI is not set");
        }

        const client = new MongoClient(uri);
        cache.diceChessDb = client.connect().then((c) => c.db(DB_NAME));
    }

    return cache.diceChessDb;
}

// The matches collection: one document per match, in the Match shape
export async function getMatches(): Promise<Collection<Match>> {
    const db = await connect();
    return db.collection<Match>(MATCHES_COLLECTION);
}

export async function getUsers(): Promise<Collection<User>> {
    const db = await connect();
    return db.collection<User>(USERS_COLLECTION);
}