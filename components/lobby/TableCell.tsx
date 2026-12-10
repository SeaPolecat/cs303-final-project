"use client";

// Dice Chess · components/lobby/TableCell.tsx
// Written by Siyu (front end). One open table in the lobby grid (the whole cell is the join button).

import styled from "styled-components";
import { Oled, OledBig, OledLabel } from "@/components/ui";
import { CLOSING_SECONDS, TABLE_SECONDS, clock } from "@/components/lobby/time";
import { Lobby } from "@/lib/game";
import { colors, motion } from "@/lib/theme";

/* One table in the grid (TE product cell). The whole cell is the button. */
const Cell = styled.button<{ $closing: boolean }>`
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-height: 320px;
    padding: 22px 24px;
    text-align: left;
    border-right: 1px solid ${colors.hair};
    border-bottom: 1px solid ${colors.hair};
    transition: background-color ${motion.hover};

    .name {
        font-size: 16px;
    }

    .action {
        color: ${colors.orange};
        font-size: 14px;
    }

    .action .arrow {
        opacity: 0;
        transition: opacity ${motion.hover};
    }

    /* Countdown screen in the middle of the cell */
    .screen {
        width: 220px;
        height: 128px;
        margin: 28px auto 0;
        padding: 14px 16px;
        border: 1.5px solid transparent;
        transition: border-color ${motion.hover}, transform ${motion.press};
    }

    /* Thin bar that empties over 5 minutes */
    .bar {
        position: absolute;
        left: 16px;
        right: 16px;
        bottom: 16px;
        height: 1px;
        background-color: ${colors.oledDim};
    }

    .bar span {
        position: absolute;
        top: -0.5px;
        left: 0;
        height: 2px;
        background-color: ${(props) => (props.$closing ? colors.orange : colors.oledInk)};
        transition: width 1s linear;
    }

    /* Host name at the bottom */
    .host {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-top: auto;
        font-size: 12px;
    }

    .host i {
        width: 10px;
        height: 10px;
        background-color: ${colors.blue};
        border-radius: 50%;
    }

    /* Hover: cell lifts to body grey, screen gets an orange edge, arrow appears */
    &:hover:not(:disabled) {   /* :hover = mouse over; :not(:disabled) = only when enabled */
        background-color: ${colors.body};
    }

    &:hover:not(:disabled) .action .arrow {   /* :hover = mouse over; :not(:disabled) = only when enabled */
        opacity: 1;
    }

    &:hover:not(:disabled) .screen {   /* :hover = mouse over; :not(:disabled) = only when enabled */
        border-color: ${colors.orange};
    }

    /* Pressed: darker, screen drops 3 px */
    &:active:not(:disabled) {   /* :active = being pressed; :not(:disabled) = only when enabled */
        background-color: ${colors.capPress};
    }

    &:active:not(:disabled) .screen {   /* :active = being pressed; :not(:disabled) = only when enabled */
        transform: translateY(3px);
    }

    &:disabled {   /* :disabled = turned off */
        opacity: 0.5;
    }
`;

/* Countdown digits */
const Time = styled(OledBig)`
    margin-top: 12px;
`;

type TableCellProps = {
    lobby: Lobby;
    seconds: number;      // time left
    mine: boolean;        // the player is the host
    joining: boolean;     // waiting for the server after clicking
    disabled: boolean;
    onJoin: () => void;
};

// One open table: name, countdown screen, host
export default function TableCell({ lobby, seconds, mine, joining, disabled, onJoin }: TableCellProps) {
    const closing = seconds <= CLOSING_SECONDS;
    const percentLeft = (seconds / TABLE_SECONDS) * 100;

    let action = "join";
    if (joining) {
        action = "joining…";
    } else if (mine) {
        action = "your table · open";
    }

    return (
        <Cell $closing={closing} onClick={onJoin} disabled={disabled}>

            {/* Table name and action */}
            <span className="name">{lobby.name}</span>
            <span className="action">
                {action} <span className="arrow">↗</span>
            </span>

            {/* Countdown (spans, because a button may not contain divs) */}
            <Oled as="span" className="screen">
                <OledLabel as="span" $size={12}>
                    {joining ? "JOINING" : "CLOSES IN"}
                </OledLabel>
                <Time as="span" $size={46} $color={closing ? colors.orange : undefined}>
                    {joining ? "···" : clock(seconds)}
                </Time>

                {/* Width changes every second, so it is set inline instead of
                    making styled-components generate a new class each second */}
                <span className="bar">
                    <span style={{ width: `${percentLeft}%` }} />
                </span>
            </Oled>

            {/* Host */}
            <span className="host">
                <i />
                host · {lobby.hostName ?? lobby.host}
            </span>

        </Cell>
    );
}
