"use client";

// Dice Chess · components/lobby/CreateTable.tsx
// Written by Siyu (front end). "Start a new table" form + rules toggle.

import { useState } from "react";
import { useRouter } from "next/navigation";
import styled from "styled-components";
import { Button, Field, TextButton } from "@/components/ui";
import { createLobby } from "@/lib/api";
import { colors } from "@/lib/theme";

/* Form under the big title */
const Form = styled.form`
    display: flex;
    flex-direction: column;
    gap: 18px;
    max-width: 520px;
    margin-top: 26px;
`;

/* Name field and button on one line */
const Row = styled.div`
    display: flex;
    align-items: flex-end;
    gap: 16px;

    & > div {
        flex: 1;
    }
`;

/* Grey hint, or the error in red */
const Hint = styled.p<{ $error?: boolean }>`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    color: ${(props) => (props.$error ? colors.bad : colors.mute)};
    font-size: 14px;
`;

/* Rules, shown after clicking "how duels work" */
const Rules = styled.p`
    padding-left: 12px;
    color: ${colors.inkSoft};
    font-size: 14px;
    line-height: 1.6;
    border-left: 2px solid ${colors.orange};
`;

// Create a table, then go to its game page
export default function CreateTable({ player }: { player: string }) {
    const router = useRouter();

    // Table name, error message, waiting for the server, rules open
    const [name, setName] = useState("");
    const [error, setError] = useState("");
    const [creating, setCreating] = useState(false);
    const [showRules, setShowRules] = useState(false);

    const nameValid = /^[a-z0-9-]{1,24}$/.test(name.trim().toLowerCase());

    // Ask the server to create the table
    async function create(e: React.FormEvent) {
        e.preventDefault();
        setCreating(true);
        setError("");

        const res = await createLobby(name, player);

        if ("error" in res) {
            setError(res.error);
            setCreating(false);
            return;
        }

        router.push(`/play/${res.id}`);
    }

    return (
        <Form onSubmit={create}>

            {/* Table name + create button */}
            <Row>
                <Field $error={!!error}>
                    <label htmlFor="table-name">start a new table</label>
                    <input
                        id="table-name"
                        autoComplete="off"
                        placeholder="table name, e.g. friday-blitz"
                        value={name}
                        onChange={(e) => {
                            setName(e.target.value);
                            setError("");
                        }}
                    />
                </Field>

                <Button disabled={!nameValid || creating}>
                    {creating ? "creating…" : "create"} <span className="arrow">→</span>
                </Button>
            </Row>

            {/* Hint or error, with the rules toggle */}
            <Hint $error={!!error}>
                {error || "or join one of the tables below."}
                {!error && (
                    <TextButton type="button" onClick={() => setShowRules(!showRules)}>
                        {showRules ? "hide rules" : "how duels work"}
                    </TextButton>
                )}
            </Hint>

            {showRules && (
                <Rules>
                    Normal chess moves. Moving onto an enemy piece starts a duel: the attacker rolls two dice and keeps
                    the higher, the defender rolls one. The lower roll loses its piece; a tie cancels the move. Take the
                    king to win. Tables close after 5 minutes if nobody joins.
                </Rules>
            )}

        </Form>
    );
}
