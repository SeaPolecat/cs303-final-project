"use client";

// Dice Chess · components/game/GameClient.tsx
// Written by Siyu (front end). Game page: polling, board clicks, what the OLED shows, function keys.

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styled from "styled-components";
import Nav from "@/components/Nav";
import { Button, Oled, Page } from "@/components/ui";
import { clock } from "@/components/lobby/time";
import ChessBoard from "@/components/game/ChessBoard";
import PlayerStrip from "@/components/game/PlayerStrip";
import ScreenMessage from "@/components/game/ScreenMessage";
import DuelScreen from "@/components/game/DuelScreen";
import MoveLog from "@/components/game/MoveLog";
import GameKeys from "@/components/game/GameKeys";
import { cancelLobby, getMatch, joinLobby, resign, sendMove } from "@/lib/api";
import { Color, Duel, Match, PIECE_NAME, colorOf, nameOf as seatName, parseSquare } from "@/lib/game";
import type { PlayerIdentity } from "@/lib/types/player";
import { legalMoves } from "@/lib/rules";
import { colors } from "@/lib/theme";

// Timings (ms)
const POLL_MS = 1000;      // ask the server for the opponent's move every second
const ROLL_MS = 900;       // dice tumble
const RESULT_MS = 2200;    // duel result stays on the OLED
const REVEAL_MS = 3000;    // "you play white" after someone joins
const ILLEGAL_MS = 2400;   // illegal move message
const CONFIRM_MS = 3000;   // time to click resign a second time

// Rules text for the "rules" key
const RULES =
    "moving onto a piece starts a duel. attacker rolls 2 dice and keeps the higher, " +
    "defender rolls 1. lower roll loses its piece, a tie cancels the move. take the king to win.";

// "1 move", "2 moves"
function plural(count: number, word: string): string {
    return count === 1 ? word : `${word}s`;
}

// The other colour
function other(color: Color): Color {
    return color === "white" ? "black" : "white";
}

// "07" style move number
function moveLabel(moveNo: number): string {
    return String(moveNo + 1).padStart(2, "0");
}

/* Title row above the device */
const Head = styled.header`
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    width: min(1248px, 100% - 96px);
    margin: 8px auto 18px;

    h2 {
        font-size: 28px;
        font-weight: 300;
        letter-spacing: -0.01em;
    }

    p {
        margin-top: 4px;
        color: ${colors.mute};
        font-size: 13px;
    }

    .back {
        color: ${colors.orange};
        font-size: 13px;
    }

    .back:hover {   /* :hover = mouse over */
        text-decoration: underline;
    }
`;

/* The "device": board on the left, OLED + keys on the right */
const Device = styled.section`
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 44px;
    align-items: start;
    width: min(1248px, 100% - 96px);
    margin: 0 auto 40px;
    padding: 26px 36px 26px 30px;
    background-color: ${colors.body};
    border: 1px solid ${colors.hair};
    border-radius: 28px;

    @media (max-width: 1180px) {
        grid-template-columns: 1fr;
    }
`;

/* Opponent strip, board, your strip */
const BoardColumn = styled.div`
    display: flex;
    flex-direction: column;
    gap: 14px;
`;

/* OLED + keys */
const Right = styled.div`
    display: flex;
    flex-direction: column;
    gap: 24px;
    min-width: 0;
`;

/* The big OLED screen */
const Screen = styled(Oled)`
    display: flex;
    flex-direction: column;
    height: 420px;
    padding: 22px 26px;
`;

/* Join button under the "open table" message */
const JoinButton = styled(Button)`
    align-self: flex-start;
    margin-top: 8px;
`;

type DuelView = {
    duel: Duel;
    phase: "rolling" | "result";
};

type GameClientProps = {
    id: string;                // table name from the URL
    player: PlayerIdentity;    // signed-in player (Ethan's getPlayer())
};

// The game page
export default function GameClient({ id, player }: GameClientProps) {
    const router = useRouter();

    // Server data
    const [match, setMatch] = useState<Match | null>(null);
    const [loaded, setLoaded] = useState(false);

    // Board interaction
    const [selected, setSelected] = useState<string | null>(null);
    const [sending, setSending] = useState(false);
    const [illegal, setIllegal] = useState<{ square: string; message: string } | null>(null);

    // Animations on the OLED
    const [duelView, setDuelView] = useState<DuelView | null>(null);
    const [reveal, setReveal] = useState(false);
    const [tick, setTick] = useState(0);

    // Function keys
    const [flip, setFlip] = useState(false);
    const [panel, setPanel] = useState<"none" | "rules" | "log">("none");
    const [resignArmed, setResignArmed] = useState(false);

    // Current time for the waiting countdown
    const [now, setNow] = useState(() => Date.now());

    // Values that survive re-renders without causing one
    const lastMoveNo = useRef(-1);
    const revealed = useRef(false);

    // A new match snapshot arrived: start the duel animation / colour reveal when needed
    const receive = useCallback((next: Match | null) => {
        setLoaded(true);
        setMatch(next);

        if (!next) {
            return;
        }

        // A move with a duel happened since last time
        if (lastMoveNo.current >= 0 && next.moveNo > lastMoveNo.current && next.lastDuel) {
            const duel = next.lastDuel;
            setDuelView({ duel, phase: "rolling" });
            setTimeout(() => setDuelView({ duel, phase: "result" }), ROLL_MS);
            setTimeout(() => setDuelView((view) => (view?.duel === duel ? null : view)), ROLL_MS + RESULT_MS);
        }

        // The game just started: show which colour you play
        if (next.status === "playing" && next.moveNo === 0 && !revealed.current) {
            revealed.current = true;
            setReveal(true);
            setTimeout(() => setReveal(false), REVEAL_MS);
        }

        lastMoveNo.current = next.moveNo;
    }, []);

    // Poll the server and keep the clock running
    useEffect(() => {
        getMatch(id).then(receive);

        const poll = setInterval(() => getMatch(id).then(receive), POLL_MS);
        const clockTimer = setInterval(() => setNow(Date.now()), 1000);

        return () => {
            clearInterval(poll);
            clearInterval(clockTimer);
        };
    }, [id, receive]);

    // Dice faces change quickly while rolling
    useEffect(() => {
        if (duelView?.phase !== "rolling") {
            return;
        }

        const timer = setInterval(() => setTick((value) => value + 1), 60);
        return () => clearInterval(timer);
    }, [duelView?.phase]);

    // ---------- Derived values ----------

    let me: Color | null = null;
    if (match?.white === player.id) {
        me = "white";
    } else if (match?.black === player.id) {
        me = "black";
    }

    // Display name of whoever plays this colour (the match stores ids, plus names to show)
    const nameOf = (color: Color) => (match ? seatName(match, color) : "—");
    const myTurn = !!match && match.status === "playing" && me === match.turn && !duelView && !reveal;
    const targets = selected && match ? legalMoves(match.board, selected) : [];
    const flipped = (me === "black") !== flip;
    const oppColor: Color = me ? other(me) : "black";

    // ---------- Handlers ----------

    // Click a square: select a piece, or move the selected piece there
    async function clickSquare(square: string) {
        if (!match || !myTurn || sending) {
            return;
        }

        // Second click on a legal target: send the move
        if (selected && targets.includes(square)) {
            setSending(true);
            const res = await sendMove(match.id, selected, square);
            setSending(false);
            setSelected(null);

            if (res.State === "error") {
                setIllegal({ square, message: res.message ?? "That move isn't allowed." });
                setTimeout(() => setIllegal(null), ILLEGAL_MS);
            }

            receive(await getMatch(id));
            return;
        }

        // Otherwise select (or unselect) one of your pieces
        const [r, c] = parseSquare(square);
        const isMine = colorOf(match.board[r][c]) === me;
        setIllegal(null);
        setSelected(isMine && square !== selected ? square : null);
    }

    // Resign key: cancels a waiting table, otherwise asks for a second click
    async function onResign() {
        if (!match) {
            return;
        }

        if (match.status === "waiting") {
            await cancelLobby(match.id);
            router.push("/");
            return;
        }

        if (!resignArmed) {
            setResignArmed(true);
            setTimeout(() => setResignArmed(false), CONFIRM_MS);
            return;
        }

        await resign(match.id);
        setResignArmed(false);
        receive(await getMatch(id));
    }

    // Join button for visitors on an open table
    async function onJoin() {
        if (!match) {
            return;
        }

        await joinLobby(match.id);
        receive(await getMatch(id));
    }

    // ---------- OLED content (first match wins) ----------

    function screen() {
        // Still loading / table gone
        if (!loaded) {
            return <ScreenMessage top="CONNECTING" main="···" />;
        }
        if (!match) {
            return (
                <ScreenMessage
                    top="TABLE"
                    main="CLOSED"
                    note="this table doesn't exist any more. go back to the lobby to start a new one."
                />
            );
        }

        // Duel animation
        if (duelView) {
            return (
                <DuelScreen
                    duel={duelView.duel}
                    phase={duelView.phase}
                    tick={tick}
                    attackerName={nameOf(duelView.duel.attacker)}
                    defenderName={nameOf(other(duelView.duel.attacker))}
                />
            );
        }

        // Game over
        if (match.status === "finished" && match.winner) {
            const won = me === match.winner;
            const result = won ? "YOU WIN" : "YOU LOSE";

            return (
                <ScreenMessage
                    top={match.endReason === "resign" ? "RESIGNED" : "KING TAKEN"}
                    main={me ? result : `${nameOf(match.winner).toUpperCase()} WINS`}
                    accent={won}
                    note={`${nameOf(match.winner)} wins after ${match.moveNo} moves. this table is closed.`}
                />
            );
        }

        // Waiting for a second player
        if (match.status === "waiting") {
            const seconds = Math.max(0, Math.ceil((match.expiresAt - now) / 1000));

            // Host sees the countdown
            if (match.host === player.id) {
                return (
                    <ScreenMessage
                        top="WAITING FOR OPPONENT"
                        main={clock(seconds)}
                        accent={seconds <= 30}
                        note={`"${match.name}" is listed in the lobby. it closes when the timer runs out.`}
                    />
                );
            }

            // Anyone else can join from here
            return (
                <>
                    <ScreenMessage
                        top={`${(match.hostName ?? match.host).toUpperCase()}'S TABLE`}
                        main="OPEN"
                        note="this table is waiting for a second player."
                    />
                    <JoinButton onClick={onJoin}>
                        join this table <span className="arrow">→</span>
                    </JoinButton>
                </>
            );
        }

        // Colour reveal right after someone joined
        if (reveal && me) {
            return (
                <ScreenMessage
                    top={`${nameOf(other(me))} joined`.toUpperCase()}
                    main={`YOU PLAY ${me.toUpperCase()}`}
                    accent
                    note={me === "white" ? "white moves first. starting…" : `${nameOf("white")} moves first. starting…`}
                />
            );
        }

        // Server rejected the move
        if (illegal) {
            return <ScreenMessage top="ILLEGAL MOVE" main="TRY AGAIN" color={colors.bad} note={illegal.message} />;
        }

        // Panels opened from the keys
        if (panel === "rules") {
            return (
                <ScreenMessage
                    top="RULES"
                    main="DUELS"
                    note={RULES}
                />
            );
        }
        if (panel === "log") {
            return <MoveLog log={match.log} moveNo={match.moveNo} />;
        }

        // Waiting for the server to accept a move
        if (sending) {
            return (
                <ScreenMessage
                    top="CHECKING"
                    main="SENDING…"
                    note={`{ "Cur_loc": "${selected}", "Move_loc": "…" }`}
                />
            );
        }

        // Spectator
        if (!me) {
            return (
                <ScreenMessage
                    top="WATCHING"
                    main={`${match.turn.toUpperCase()} TO MOVE`}
                    note="you are not one of the two players at this table."
                />
            );
        }

        // Your turn with a piece selected: count moves and duels
        if (myTurn && selected) {
            const [r, c] = parseSquare(selected);
            const piece = match.board[r][c].toUpperCase();

            const duels = targets.filter((target) => {
                const [y, x] = parseSquare(target);
                return match.board[y][x] !== ".";
            }).length;
            const moves = targets.length - duels;
            const counts = `${moves} ${plural(moves, "move")} · ${duels} ${plural(duels, "duel")}`;

            return (
                <ScreenMessage
                    top="SELECTED"
                    main={`${PIECE_NAME[piece].toUpperCase()} ${selected.toUpperCase()}`}
                    accent
                    note={`${counts}. green dot = move, dashed ring = duel.`}
                />
            );
        }

        // Your turn, nothing selected
        if (myTurn) {
            return (
                <ScreenMessage
                    top={`MOVE ${moveLabel(match.moveNo)}`}
                    main="YOUR MOVE"
                    note="pick a piece. moving onto an enemy piece starts a dice duel."
                />
            );
        }

        // Opponent's turn
        return (
            <ScreenMessage
                top={`MOVE ${moveLabel(match.moveNo)}`}
                main={`${nameOf(match.turn).toUpperCase()} IS MOVING`}
                color={colors.oledDim}
                note="you'll see their move here as soon as the server has it."
            />
        );
    }

    // ---------- Text for the head and strips ----------

    let subtitle = "…";
    if (match?.status === "playing") {
        subtitle = `move ${moveLabel(match.moveNo)} · ${match.turn} to move`;
    } else if (match?.status === "waiting") {
        subtitle = "waiting for a second player";
    } else if (match) {
        subtitle = "game over";
    }

    let connection = "connecting";
    if (match) {
        connection = "server ok · polling 1 s · mock data";
    } else if (loaded) {
        connection = "table not found";
    }

    let oppTag = "";
    if (match?.status === "waiting") {
        oppTag = "waiting to join";
    } else if (match?.status === "finished") {
        oppTag = match.winner === oppColor ? "winner" : "";
    } else if (match?.turn === oppColor) {
        oppTag = "thinking…";
    }

    let myTag = "";
    if (match?.status === "finished") {
        myTag = match.winner === me ? "winner" : "";
    } else if (myTurn) {
        myTag = "your turn";
    }

    const waiting = match?.status === "waiting";

    let oppName = "…";
    if (waiting) {
        oppName = "empty seat";
    } else if (match) {
        oppName = nameOf(oppColor);
    }
    const hostNote = !me && match?.host === player.id ? ", host" : "";

    return (
        <Page>
            <Nav player={player.name} />

            {/* Back link, table name, connection status */}
            <Head>
                <div>
                    <Link href="/" className="back">← lobby</Link>
                    <h2>{match?.name ?? id}</h2>
                    <p>{subtitle}</p>
                </div>
                <p>{connection}</p>
            </Head>

            <Device>

                {/* Left: players and board */}
                <BoardColumn>
                    <PlayerStrip
                        side="opponent"
                        name={oppName}
                        color={waiting ? null : oppColor}
                        tag={oppTag}
                    />

                    <ChessBoard
                        board={match?.board ?? null}
                        flipped={flipped}
                        me={me}
                        canMove={myTurn}
                        busy={sending}
                        selected={selected}
                        targets={targets}
                        lastMove={match?.lastMove ?? null}
                        illegalSquare={illegal?.square ?? null}
                        duel={duelView?.duel ?? null}
                        onSquare={clickSquare}
                    />

                    <PlayerStrip
                        side="you"
                        name={`${player.name} (you${hostNote})`}
                        color={me}
                        tag={myTag}
                        active={myTurn}
                    />
                </BoardColumn>

                {/* Right: OLED and function keys */}
                <Right>
                    <Screen aria-live="polite">{screen()}</Screen>

                    <GameKeys
                        match={match}
                        panel={panel}
                        flip={flip}
                        resignArmed={resignArmed}
                        isPlayer={!!me}
                        onPanel={setPanel}
                        onFlip={() => setFlip(!flip)}
                        onResign={onResign}
                        onLobby={() => router.push("/")}
                    />
                </Right>

            </Device>
        </Page>
    );
}
