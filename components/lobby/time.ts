// Dice Chess · components/lobby/time.ts
// Written by Siyu (front end). Countdown helpers for lobby tables.

import { Lobby } from "@/lib/game";

// Tables are listed for 5 minutes; the last 30 s are shown in orange
export const TABLE_SECONDS = 300;
export const CLOSING_SECONDS = 30;

// 252 -> "04:12"
export function clock(seconds: number): string {
    const m = String(Math.floor(seconds / 60)).padStart(2, "0");
    const s = String(seconds % 60).padStart(2, "0");
    return `${m}:${s}`;
}

// Seconds until a table closes
export function secondsLeft(lobby: Lobby, now: number): number {
    return Math.max(0, Math.ceil((lobby.expiresAt - now) / 1000));
}
