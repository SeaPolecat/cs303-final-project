// Dice Chess · app/play/[id]/page.tsx
// Written by Siyu (front end). Route "/play/<table>". The game page.

import { redirect } from "next/navigation";
import GameClient from "@/components/game/GameClient";
import { getPlayer } from "@/lib/player";

export const dynamic = "force-dynamic";

// Game page for one table: /play/<table-name>. Not signed in -> sign in first, then come back.
export default async function PlayPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const player = await getPlayer();

    if (!player) {
        redirect(`/login?next=${encodeURIComponent(`/play/${id}`)}`);
    }

    return <GameClient id={id} player={player} />;
}
