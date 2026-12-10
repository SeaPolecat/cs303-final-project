"use client";

// Dice Chess · components/lobby/LobbyClient.tsx
// Written by Siyu (front end). Lobby page: create a table, see open tables, join one.

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styled from "styled-components";
import Nav from "@/components/Nav";
import CreateTable from "@/components/lobby/CreateTable";
import LobbyStats from "@/components/lobby/LobbyStats";
import TableCell from "@/components/lobby/TableCell";
import { secondsLeft } from "@/components/lobby/time";
import { Oled, OledBig, OledLabel, Page } from "@/components/ui";
import { joinLobby, listLobbies } from "@/lib/api";
import type { PlayerIdentity } from "@/lib/types/player";
import { Lobby } from "@/lib/game";
import { colors } from "@/lib/theme";

const REFRESH_MS = 10_000;

/* Title + form on the left, stats screen on the right */
const Hero = styled.section`
    display: grid;
    grid-template-columns: 1fr 440px;
    align-items: start;
    gap: 48px;
    padding: 24px 48px 48px;

    @media (max-width: 1180px) {
        grid-template-columns: 1fr;
    }
`;

/* Big thin title */
const Title = styled.h1`
    font-size: 112px;
    font-weight: 100;
    letter-spacing: -0.03em;
    line-height: 1;
`;

/* Error line above the grid */
const JoinError = styled.p`
    padding: 0 48px 12px;
    color: ${colors.bad};
    font-size: 14px;
`;

/* Grid of open tables */
const Grid = styled.section`
    flex: 1;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    border-top: 1px solid ${colors.hair};
`;

/* Shown when there are no tables */
const Empty = styled.div`
    grid-column: 1 / -1;
    display: flex;
    align-items: center;
    gap: 40px;
    padding: 60px 48px;
    color: ${colors.mute};
`;

/* Small "NONE" screen in the empty state */
const EmptyScreen = styled(Oled)`
    width: 220px;
    height: 128px;
    padding: 14px 16px;
`;

/* "NONE" on that screen */
const EmptyWord = styled(OledBig)`
    margin-top: 14px;
`;

type LobbyClientProps = {
    initial: Lobby[];          // first table list, loaded on the server
    serverNow: number;         // server clock, so the first countdown matches
    player: PlayerIdentity;    // signed-in player (Ethan's getPlayer())
};

// Lobby page: create a table or join one
export default function LobbyClient({ initial, serverNow, player }: LobbyClientProps) {
    const router = useRouter();

    // Tables from the server, and the current time for the countdowns
    const [lobbies, setLobbies] = useState(initial);
    const [now, setNow] = useState(serverNow);

    // Table being joined, and the error if joining fails
    const [joining, setJoining] = useState("");
    const [joinError, setJoinError] = useState("");

    // Countdown ticks every second; the list refreshes every 10 s
    useEffect(() => {
        const tick = setInterval(() => setNow(Date.now()), 1000);
        const poll = setInterval(() => listLobbies().then(setLobbies), REFRESH_MS);

        return () => {
            clearInterval(tick);
            clearInterval(poll);
        };
    }, []);

    // Join a table, then go to its game page
    async function join(lobby: Lobby) {
        setJoining(lobby.id);
        setJoinError("");

        const res = await joinLobby(lobby.id);

        if ("error" in res) {
            setJoinError(`${lobby.name}: ${res.error}`);
            setJoining("");
            listLobbies().then(setLobbies);
            return;
        }

        router.push(`/play/${res.id}`);
    }

    // Only tables that still have time left
    const open = lobbies.filter((lobby) => secondsLeft(lobby, now) > 0);
    const nextSeconds = open.length ? Math.min(...open.map((lobby) => secondsLeft(lobby, now))) : 0;

    return (
        <Page>

            <Nav player={player.name} current="lobby" tables={open.length} />

            {/* Title, create form and stats */}
            <Hero>
                <div>
                    <Title>open tables</Title>
                    <CreateTable />
                </div>
                <LobbyStats open={open.length} nextSeconds={nextSeconds} />
            </Hero>

            {joinError && <JoinError role="alert">{joinError}</JoinError>}

            {/* Open tables */}
            <Grid aria-label="Open tables">

                {open.length === 0 && (
                    <Empty>
                        <EmptyScreen>
                            <OledLabel $size={12}>TABLES</OledLabel>
                            <EmptyWord $size={44}>NONE</EmptyWord>
                        </EmptyScreen>
                        <p>
                            no open tables right now. start one above — it shows up here
                            for everyone within 10 seconds.
                        </p>
                    </Empty>
                )}

                {open.map((lobby) => (
                    <TableCell
                        key={lobby.id}
                        lobby={lobby}
                        seconds={secondsLeft(lobby, now)}
                        mine={lobby.host === player.id}
                        joining={joining === lobby.id}
                        disabled={!!joining}
                        onJoin={() => join(lobby)}
                    />
                ))}

            </Grid>

        </Page>
    );
}
