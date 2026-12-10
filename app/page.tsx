// Dice Chess · app/page.tsx
// Written by Siyu (front end). Route "/" (lobby). Server component: loads the first table list.

import { redirect } from "next/navigation";
import LobbyClient from "@/components/lobby/LobbyClient";
import { listLobbies, serverTime } from "@/lib/api";
import { getPlayer } from "@/lib/player";

export const dynamic = "force-dynamic";

// Lobby page: the server loads the first list, the client keeps it fresh.
// Not signed in -> sign in first (Ethan's getPlayer()).
export default async function Home() {
    const player = await getPlayer();

    if (!player) {
        redirect("/login?next=/");
    }

    const [lobbies, now] = await Promise.all([listLobbies(), serverTime()]);

    return <LobbyClient initial={lobbies} serverNow={now} player={player} />;
}
