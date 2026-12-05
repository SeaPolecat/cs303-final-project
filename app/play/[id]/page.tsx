// Dice Chess · app/play/[id]/page.tsx
// Written by Siyu (front end). Route "/play/<table>". The game page.

import GameClient from "@/components/game/GameClient";

export const dynamic = "force-dynamic";

// Game page for one table: /play/<table-name>
export default async function PlayPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    return <GameClient id={id} />;
}
