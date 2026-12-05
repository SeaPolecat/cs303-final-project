"use client";

// Dice Chess · components/Die.tsx
// Written by Siyu (front end). One die face drawn with pips, used on the duel screen.

import styled from "styled-components";
import { colors } from "@/lib/theme";

// Which of the 9 grid spots have a pip for each face
const PIPS: Record<number, number[]> = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8],
};

/* Die face drawn with thin lines, pips on a 3x3 grid */
const Face = styled.div<{ $color: string }>`
    display: grid;
    grid-template: repeat(3, 1fr) / repeat(3, 1fr);
    width: 72px;
    height: 72px;
    padding: 10px;
    color: ${(props) => props.$color};
    border: 1.5px solid currentColor;
    border-radius: 10px;

    i {
        width: 9px;
        height: 9px;
        place-self: center;
        background-color: currentColor;
        border-radius: 50%;
    }
`;

/* Dice side by side */
export const DiceRow = styled.div`
    display: flex;
    gap: 10px;
`;

type DieProps = {
    face: number;
    color: string;
    dim?: boolean;   // greys out the die the attacker did not keep
};

// One die on the OLED
export default function Die({ face, color, dim = false }: DieProps) {
    const spots = PIPS[face] ?? [];
    const grid = [0, 1, 2, 3, 4, 5, 6, 7, 8];

    return (
        <Face $color={dim ? colors.oledDim : color} aria-label={`die showing ${face}`}>
            {/* A pip (i) where this face has one, empty span otherwise */}
            {grid.map((spot) => (spots.includes(spot) ? <i key={spot} /> : <span key={spot} />))}
        </Face>
    );
}
