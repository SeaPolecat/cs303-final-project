"use client";

// Dice Chess · components/game/GameKeys.tsx
// Written by Siyu (front end). The four function keys under the OLED.

import styled from "styled-components";
import Key, { KeyRow } from "@/components/Key";
import { Match } from "@/lib/game";
import { colors } from "@/lib/theme";

/* Orange dot on the resign key */
const Dot = styled.span`
    display: inline-block;
    width: 14px;
    height: 14px;
    background-color: ${colors.orange};
    border-radius: 50%;
`;

type GameKeysProps = {
    match: Match | null;
    panel: "none" | "rules" | "log";
    flip: boolean;
    resignArmed: boolean;   // first resign click done, waiting for confirm
    isPlayer: boolean;      // you sit at this table
    onPanel: (panel: "none" | "rules" | "log") => void;
    onFlip: () => void;
    onResign: () => void;
    onLobby: () => void;
};

// The four function keys under the OLED
export default function GameKeys(props: GameKeysProps) {
    const { match, panel, flip, resignArmed, isPlayer, onPanel, onFlip, onResign, onLobby } = props;

    // Last key: lobby when the game is over, cancel when waiting, resign while playing
    let lastKey = <Key label="lobby" sub="back to tables" indicator="←" onClick={onLobby} />;

    if (match && match.status === "waiting") {
        lastKey = (
            <Key label="cancel table" sub="remove from lobby" indicator={<Dot />} onClick={onResign} />
        );
    } else if (match && match.status === "playing") {
        lastKey = (
            <Key
                label={resignArmed ? "sure?" : "resign"}
                sub={resignArmed ? "click again to resign" : "give up"}
                indicator={<Dot />}
                active={resignArmed}
                disabled={!isPlayer}
                onClick={onResign}
            />
        );
    }

    return (
        <KeyRow>

            {/* Rules panel */}
            <Key
                label="rules"
                sub="how duels work"
                indicator="?"
                active={panel === "rules"}
                onClick={() => onPanel(panel === "rules" ? "none" : "rules")}
            />

            {/* Flip the board */}
            <Key label="flip" sub="rotate board" indicator="⇅" active={flip} onClick={onFlip} />

            {/* Move log panel */}
            <Key
                label="moves"
                sub={`${match?.moveNo ?? 0} so far`}
                indicator="≡"
                active={panel === "log"}
                disabled={!match}
                onClick={() => onPanel(panel === "log" ? "none" : "log")}
            />

            {/* Resign / cancel / lobby */}
            {lastKey}

        </KeyRow>
    );
}
