"use client";

import { useSyncExternalStore } from "react";

// ==================================================================
// Dice Chess · components/usePlayer.ts
// PORT FOR: Ethanol (auth)
// Temporary version written by Siyu (front end).
//
// Right now the player is just a name kept in localStorage
// (no password), so two browser windows can play each other.
//
// What Ethanol needs to do when real sign-in exists:
//   - Make usePlayer() return the signed-in user's name.
//     Keep the return value: null = still loading, "" = not signed in,
//     "siyu" = signed in. Every page already handles these three cases.
//   - setPlayer() is called by the login page; replace it with your
//     sign-in call (or change components/LoginClient.tsx to use yours).
//   - On the server (lib/api.ts), read the user from the session
//     instead of trusting the `player` argument sent by the browser.
// ==================================================================

const KEY = "dice-chess-player";

// Components that show the name, so they update when it changes
const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
    listeners.add(onChange);
    window.addEventListener("storage", onChange);

    return () => {
        listeners.delete(onChange);
        window.removeEventListener("storage", onChange);
    };
}

// Save a new name and tell every component that uses it
export function setPlayer(name: string) {
    localStorage.setItem(KEY, name.trim().slice(0, 20));
    listeners.forEach((onChange) => onChange());
}

// Read the name.
// useSyncExternalStore (React hook, not covered in lecture) reads localStorage safely:
// null = not known yet (server render), "" = no name saved.
export default function usePlayer(): string | null {
    return useSyncExternalStore(
        subscribe,
        () => localStorage.getItem(KEY) ?? "",
        () => null,
    );
}
