"use client";

// Dice Chess · components/LoginClient.tsx
// Written by Siyu (front end). Sign-in page: guest nickname, or GitHub / Google.
// The sign-in itself is Ethan's (auth.ts); this file is the buttons and their style.

import { useState } from "react";
import styled from "styled-components";
import { Mark } from "@/components/Nav";
import { Button, Field } from "@/components/ui";
import { signInAsGuest, signInWith } from "@/lib/authActions";
import { colors, fonts, motion } from "@/lib/theme";

/* Whole page, content centred */
const Main = styled.main`
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 18px;
    min-height: 100vh;
    padding: 48px;
    text-align: center;
`;

/* Big thin title */
const Title = styled.h1`
    font-size: 112px;
    font-weight: 100;
    letter-spacing: -0.03em;
    line-height: 1;
`;

/* One-line description */
const Sub = styled.p`
    color: ${colors.mute};
    font-size: 16px;
`;

/* Column with the guest form and the other sign-in options */
const Panel = styled.div`
    display: flex;
    flex-direction: column;
    gap: 22px;
    width: min(420px, 100%);
    margin-top: 36px;
    text-align: left;
`;

/* Nickname field + button */
const Form = styled.form`
    display: flex;
    flex-direction: column;
    gap: 22px;
`;

/* "or" with a thin line on both sides */
const Divider = styled.div`
    display: flex;
    align-items: center;
    gap: 14px;
    color: ${colors.mute};
    font-family: ${fonts.mono};
    font-size: 11px;
    letter-spacing: 0.08em;
    text-transform: uppercase;

    &::before,
    &::after {   /* ::before / ::after = the two lines, drawn by CSS */
        content: "";
        flex: 1;
        height: 1px;
        background-color: ${colors.hair};
    }
`;

/* GitHub / Google: light key-cap button, same size as the main button */
const ProviderButton = styled.button`
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 12px;
    width: 100%;
    height: 56px;
    background-color: ${colors.cap};
    color: ${colors.ink};
    font-size: 16px;
    border: 1px solid ${colors.hair};
    border-radius: 10px;
    transition: background-color ${motion.hover}, border-color ${motion.hover}, transform ${motion.press};

    svg {
        width: 20px;
        height: 20px;
    }

    &:hover:not(:disabled) {   /* :hover = mouse over; :not(:disabled) = only when enabled */
        background-color: ${colors.capHover};
        border-color: ${colors.ink};
    }

    &:active:not(:disabled) {   /* :active = being pressed */
        background-color: ${colors.capPress};
        transform: translateY(1px) scale(0.98);
    }

    &:disabled {   /* :disabled = waiting for the other site */
        color: ${colors.mute};
        cursor: wait;
    }
`;

/* Small note at the bottom */
const Foot = styled.p`
    margin-top: 8px;
    color: ${colors.mute};
    font-size: 12px;
`;

/* GitHub logo */
function GitHubIcon() {
    return (
        <svg viewBox="0 0 24 24" aria-hidden>
            <path
                fill="currentColor"
                d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"
            />
        </svg>
    );
}

/* Google logo (four colours) */
function GoogleIcon() {
    return (
        <svg viewBox="0 0 24 24" aria-hidden>
            <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.45a5.5 5.5 0 0 1-2.39 3.62v3h3.86c2.26-2.08 3.58-5.15 3.58-8.81Z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.92l-3.86-3c-1.07.72-2.45 1.15-4.08 1.15-3.13 0-5.79-2.11-6.74-4.96H1.27v3.1A12 12 0 0 0 12 24Z" />
            <path fill="#FBBC05" d="M5.26 14.27a7.2 7.2 0 0 1 0-4.54v-3.1H1.27a12 12 0 0 0 0 10.74l3.99-3.1Z" />
            <path fill="#EA4335" d="M12 4.77c1.76 0 3.35.61 4.6 1.8l3.42-3.42A11.5 11.5 0 0 0 12 0 12 12 0 0 0 1.27 6.63l3.99 3.1C6.21 6.88 8.87 4.77 12 4.77Z" />
        </svg>
    );
}

type LoginClientProps = {
    next: string;        // page to go back to after signing in
    github: boolean;     // show the GitHub button
    google: boolean;     // show the Google button
};

// Sign-in page
export default function LoginClient({ next, github, google }: LoginClientProps) {

    // Guest nickname
    const [name, setName] = useState("");
    const valid = /^[A-Za-z0-9_-]{2,20}$/.test(name.trim());
    const showError = name !== "" && !valid;

    // Waiting for the sign-in, and the server's error message
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState("");

    // Play as guest: Ethan's "guest" sign-in with the nickname
    async function handleGuest(e: React.FormEvent) {
        e.preventDefault();

        if (!valid || busy) {
            return;
        }

        setBusy(true);
        setMessage("");

        try {
            const result = await signInAsGuest(name.trim(), next);

            // Success redirects away; only a problem comes back here
            if (result?.error) {
                setMessage(result.error);
                setBusy(false);
            }
        } catch {
            setMessage("Something went wrong. Please try again.");
            setBusy(false);
        }
    }

    // GitHub / Google: leave for their sign-in page
    async function handleProvider(provider: "github" | "google") {
        setBusy(true);

        try {
            await signInWith(provider, next);
        } catch {
            setMessage("Could not reach the sign-in page. Please try again.");
            setBusy(false);
        }
    }

    const hasProviders = github || google;

    return (
        <Main>

            {/* Brand */}
            <Mark />
            <Title>dice chess</Title>
            <Sub>chess, except every capture is a dice duel.</Sub>

            <Panel>

                {/* Guest: nickname only */}
                <Form onSubmit={handleGuest}>
                    <Field $error={showError || message !== ""}>
                        <label htmlFor="player-name">your name</label>
                        <input
                            id="player-name"
                            autoFocus
                            autoComplete="off"
                            maxLength={20}
                            placeholder="e.g. siyu"
                            value={name}
                            onChange={(e) => {
                                setName(e.target.value);
                                setMessage("");
                            }}
                        />
                        <span className="help">
                            {message || "2–20 letters, numbers, - or _"}
                        </span>
                    </Field>

                    <Button $wide disabled={!valid || busy}>
                        {busy ? "signing in…" : "play as guest"} <span className="arrow">→</span>
                    </Button>
                </Form>

                {/* GitHub / Google (only the ones that are set up) */}
                {hasProviders && <Divider>or</Divider>}

                {github && (
                    <ProviderButton type="button" disabled={busy} onClick={() => handleProvider("github")}>
                        <GitHubIcon />
                        continue with GitHub
                    </ProviderButton>
                )}

                {google && (
                    <ProviderButton type="button" disabled={busy} onClick={() => handleProvider("google")}>
                        <GoogleIcon />
                        continue with Google
                    </ProviderButton>
                )}

            </Panel>

            <Foot>guests get a new identity each time they sign in.</Foot>

        </Main>
    );
}
