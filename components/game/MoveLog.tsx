"use client";

// Dice Chess · components/game/MoveLog.tsx
// Written by Siyu (front end). OLED move list (last 16 moves).

import styled from "styled-components";
import { OledCode, OledLabel } from "@/components/ui";
import { colors } from "@/lib/theme";

const SHOWN = 16;   // how many recent moves fit on the screen

/* Two columns of moves */
const List = styled(OledCode)`
    margin-top: 14px;
    line-height: 1.9;
    columns: 2;

    span {
        display: block;
    }

    .empty {
        color: ${colors.oledDim};
    }
`;

// OLED content for the "moves" key: the last 16 moves, numbered
export default function MoveLog({ log, moveNo }: { log: string[]; moveNo: number }) {
    const recent = log.slice(-SHOWN);
    const firstNumber = log.length - recent.length + 1;

    return (
        <>
            <OledLabel>MOVES · {moveNo}</OledLabel>

            <List>
                {recent.length === 0 && <span className="empty">no moves yet</span>}
                {recent.map((line, i) => (
                    <span key={i}>{firstNumber + i}. {line}</span>
                ))}
            </List>
        </>
    );
}
