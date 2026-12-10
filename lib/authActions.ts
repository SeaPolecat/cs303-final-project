"use server";

// Dice Chess · lib/authActions.ts
// Written by Siyu (front end). What the sign-in buttons call.
// Sign-in itself is Ethan's (auth.ts): guest nickname, GitHub, Google.

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";

// Only go back to pages on this site (never to another website)
function safeNext(next: string): string {
    return next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

// "play as guest": nickname only, no account
export async function signInAsGuest(name: string, next: string): Promise<{ error: string } | void> {
    try {
        await signIn("guest", { name, redirectTo: safeNext(next) });
    } catch (error) {
        // Wrong nickname: show a message on the form
        if (error instanceof AuthError) {
            return { error: "That name can't be used. 2–20 letters, numbers, - or _." };
        }

        // Anything else is the redirect after a successful sign-in, so let it through
        throw error;
    }
}

// "continue with GitHub / Google": goes to their sign-in page and comes back
export async function signInWith(provider: "github" | "google", next: string): Promise<void> {
    await signIn(provider, { redirectTo: safeNext(next) });
}

// Nav "sign out": back to the login page
export async function signOutNow(): Promise<void> {
    await signOut({ redirectTo: "/login" });
}
