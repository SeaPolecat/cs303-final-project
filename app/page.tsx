// Dice Chess · app/page.tsx
// Written by Siyu (front end). Route "/" (lobby). Server component: loads the first table list.

import LobbyClient from "@/components/lobby/LobbyClient";
import { listLobbies, serverTime } from "@/lib/api";

export const dynamic = "force-dynamic";

// Lobby page: the server loads the first list, the client keeps it fresh
export default async function Home() {
    const [lobbies, now] = await Promise.all([listLobbies(), serverTime()]);

    return <LobbyClient initial={lobbies} serverNow={now} />;
}
