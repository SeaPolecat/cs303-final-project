"use client";

// Dice Chess · components/lobby/LobbyStats.tsx
// Written by Siyu (front end). OLED with open table count and next closing time.

import styled from "styled-components";
import { Oled, OledBig, OledLabel } from "@/components/ui";
import { clock } from "@/components/lobby/time";
import { colors, fonts } from "@/lib/theme";

/* OLED on the right of the lobby title */
const Screen = styled(Oled)`
    height: 236px;
    padding: 22px 26px;
`;

/* Big table count */
const Count = styled(OledBig)`
    margin-top: 10px;
`;

/* "next one closes in" in the bottom-right corner */
const Next = styled.div`
    position: absolute;
    right: 26px;
    bottom: 22px;
    text-align: right;

    small {
        display: block;
        color: ${colors.oledDim};
        font-family: ${fonts.mono};
        font-size: 12px;
    }
`;

// Number of open tables and the time until the next one closes
export default function LobbyStats({ open, nextSeconds }: { open: number; nextSeconds: number }) {
    return (
        <Screen aria-label="Lobby status">

            <OledLabel>OPEN TABLES</OledLabel>

            <Count $size={120}>
                {String(open).padStart(2, "0")}
            </Count>

            <Next>
                <small>next one closes in</small>
                <OledLabel $size={32} $color={colors.orange}>
                    {open ? clock(nextSeconds) : "--:--"}
                </OledLabel>
            </Next>

        </Screen>
    );
}
