// Dice Chess · app/login/page.tsx
// Written by Siyu (front end). Route "/login". Name-only sign-in page.

import { Suspense } from "react";
import LoginClient from "@/components/LoginClient";

// Name-only entry page. Ethanol can swap this for real sign-in later.
export default function LoginPage() {
    return (
        <Suspense>
            <LoginClient />
        </Suspense>
    );
}
