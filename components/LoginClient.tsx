"use client";

// Dice Chess · components/LoginClient.tsx
// Written by Siyu (front end). Login form: pick a name, then go back to the page you came from.

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import styled from "styled-components";
import usePlayer, { setPlayer } from "@/components/usePlayer";
import { Mark } from "@/components/Nav";
import { Button, Field } from "@/components/ui";
import { colors } from "@/lib/theme";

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

/* Name field + button */
const Form = styled.form`
    display: flex;
    flex-direction: column;
    gap: 22px;
    width: min(420px, 100%);
    margin-top: 36px;
    text-align: left;
`;

/* Small note at the bottom */
const Foot = styled.p`
    margin-top: 8px;
    color: ${colors.mute};
    font-size: 12px;
`;

// Login page: pick a name, then go to the lobby (or back to the table you opened)
export default function LoginClient() {
    const router = useRouter();
    const params = useSearchParams();

    // Name already saved (when changing it)
    const current = usePlayer();

    // What the user is typing (null = not typed yet, show the saved name)
    const [name, setName] = useState<string | null>(null);

    const value = name ?? current ?? "";
    const valid = /^[A-Za-z0-9_-]{2,20}$/.test(value.trim());
    const showError = value !== "" && !valid;

    // Where to go after entering
    const next = params.get("next") || "/";
    const changing = params.get("change") === "1";

    // Save the name and continue
    function enter(e: React.FormEvent) {
        e.preventDefault();

        if (!valid) {
            return;
        }

        setPlayer(value);
        router.replace(next.startsWith("/") ? next : "/");
    }

    return (
        <Main>

            {/* Brand */}
            <Mark />
            <Title>dice chess</Title>
            <Sub>chess, except every capture is a dice duel.</Sub>

            {/* Name form */}
            <Form onSubmit={enter}>
                <Field $error={showError}>
                    <label htmlFor="player-name">{changing ? "change your name" : "your name"}</label>
                    <input
                        id="player-name"
                        autoFocus
                        autoComplete="off"
                        maxLength={20}
                        placeholder="e.g. siyu"
                        value={value}
                        onChange={(e) => setName(e.target.value)}
                    />
                    <span className="help">
                        2–20 letters, numbers, - or _
                    </span>
                </Field>

                <Button $wide disabled={!valid}>
                    {changing ? "save" : "enter"} <span className="arrow">→</span>
                </Button>
            </Form>

            <Foot>no password — your name is only used to show who is playing.</Foot>

        </Main>
    );
}
