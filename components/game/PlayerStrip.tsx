"use client";

// Dice Chess · components/game/PlayerStrip.tsx
// Written by Siyu (front end). Player row above / below the board.

import styled from "styled-components";
import { Color } from "@/lib/game";
import { colors, fonts, motion } from "@/lib/theme";

/* Row above / below the board. $active = it's this player's turn. */
const Strip = styled.div<{ $active?: boolean }>`
    display: flex;
    align-items: center;
    gap: 12px;
    height: 44px;
    margin-left: 22px;
    padding: 0 16px;
    background-color: ${colors.cap};
    border: ${(props) => (props.$active ? `2px solid ${colors.orange}` : `1px solid ${colors.hair}`)};
    border-radius: 10px;
    transition: border-color ${motion.hover};

    .name {
        font-size: 15px;
    }

    .color {
        color: ${colors.mute};
        font-size: 12px;
    }

    /* Status tag on the right, e.g. YOUR TURN */
    .tag {
        margin-left: auto;
        padding: 5px 9px;
        background-color: ${(props) => (props.$active ? colors.orange : colors.body)};
        color: ${(props) => (props.$active ? colors.cap : colors.ink)};
        font-family: ${fonts.mono};
        font-size: 11px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
    }
`;

/* Coloured dot: orange = you, blue = opponent */
const Dot = styled.i<{ $you: boolean }>`
    flex: none;
    width: 10px;
    height: 10px;
    background-color: ${(props) => (props.$you ? colors.orange : colors.blue)};
    border-radius: 50%;
`;

type PlayerStripProps = {
    side: "you" | "opponent";
    name: string;
    color: Color | null;
    tag: string;
    active?: boolean;
};

// Who sits on this side, their colour, and what they are doing
export default function PlayerStrip({ side, name, color, tag, active }: PlayerStripProps) {
    return (
        <Strip $active={active}>
            <Dot $you={side === "you"} />
            <span className="name">{name}</span>
            <span className="color">{color ?? ""}</span>
            {tag && <span className="tag">{tag}</span>}
        </Strip>
    );
}
