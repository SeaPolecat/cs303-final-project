import "server-only";

import { auth } from "@/auth";
import type { PlayerIdentity } from "@/lib/types/player";

export async function getPlayer(): Promise<PlayerIdentity | null> {
    const session = await auth();

    if (!session?.user?.id) {
        return null;
    }

    return {
        id: session.user.id,
        name: session.user.name?.trim() || "Player",
        isGuest: session.user.isGuest,
    };
}

export async function requirePlayer(): Promise<PlayerIdentity> {
    const player = await getPlayer();

    if (!player) {
        throw new Error("Unauthorized");
    }

    return player;
}