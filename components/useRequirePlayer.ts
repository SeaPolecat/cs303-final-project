"use client";

// Dice Chess · components/useRequirePlayer.ts
// Written by Siyu (front end). Hook: sends visitors without a name to /login.

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import usePlayer from "@/components/usePlayer";

// Pages that need a name send the visitor to /login first, then back to this page
export default function useRequirePlayer(): string {
    const player = usePlayer();
    const router = useRouter();
    const path = usePathname();

    useEffect(() => {
        if (player === "") {
            router.replace(`/login?next=${encodeURIComponent(path)}`);
        }
    }, [player, path, router]);

    return player ?? "";
}
