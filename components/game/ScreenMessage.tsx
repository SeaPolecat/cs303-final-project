"use client";

// Dice Chess · components/game/ScreenMessage.tsx
// Written by Siyu (front end). Standard OLED layout: label, big line, help line.

import styled from "styled-components";
import { OledBig, OledCode, OledFooter, OledLabel } from "@/components/ui";
import { colors } from "@/lib/theme";

/* Big line under the label */
const Main = styled(OledBig)`
    margin-top: 18px;
`;

type ScreenMessageProps = {
    top: string;        // small dotted label
    main: string;       // big dot-matrix line
    note?: string;      // one line of help at the bottom
    accent?: boolean;   // orange main line
    color?: string;     // custom main line colour
};

// Standard OLED layout used by most screen states
export default function ScreenMessage({ top, main, note, accent, color }: ScreenMessageProps) {
    // Custom colour first, then orange for accent, otherwise the default screen white
    let mainColor = color;
    if (!mainColor && accent) {
        mainColor = colors.orange;
    }

    return (
        <>
            {/* Label */}
            <OledLabel>{top}</OledLabel>

            {/* Main line, smaller when the text is long */}
            <Main $size={main.length > 12 ? 44 : 64} $color={mainColor}>
                {main}
            </Main>

            {/* Help line pinned to the bottom */}
            {note && (
                <OledFooter>
                    <OledCode>{note}</OledCode>
                </OledFooter>
            )}
        </>
    );
}
