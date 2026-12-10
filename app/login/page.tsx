// Dice Chess · app/login/page.tsx
// Written by Siyu (front end). Route "/login". Sign-in page (guest, GitHub, Google).

import { redirect } from "next/navigation";
import LoginClient from "@/components/LoginClient";
import { getPlayer } from "@/lib/player";

export const dynamic = "force-dynamic";

type LoginProps = {
    searchParams: Promise<{ next?: string | string[] }>;
};

// Already signed in: go straight on. Otherwise show the sign-in options.
export default async function LoginPage({ searchParams }: LoginProps) {
    const { next } = await searchParams;
    const target = typeof next === "string" && next.startsWith("/") ? next : "/";

    if (await getPlayer()) {
        redirect(target);
    }

    // GitHub / Google buttons only show when their keys are set (.env.local / Vercel)
    return (
        <LoginClient
            next={target}
            github={Boolean(process.env.AUTH_GITHUB_ID)}
            google={Boolean(process.env.AUTH_GOOGLE_ID)}
        />
    );
}
