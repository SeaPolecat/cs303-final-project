"use client";

// Dice Chess · components/Key.tsx
// Written by Siyu (front end). OP-1 style function key and the row that holds four of them.

import React from "react";
import styled from "styled-components";
import { colors, motion } from "@/lib/theme";

/* One OP-1 style function key: a cap sitting inside a module */
const KeyButton = styled.button<{ $active?: boolean }>`
    position: relative;
    height: 112px;
    background-color: ${colors.body};
    text-align: left;
    border-radius: 6px;

    /* The raised cap */
    .cap {
        position: absolute;
        inset: 12px;
        background-color: ${colors.cap};
        border: ${(props) => (props.$active ? `2px solid ${colors.orange}` : `1px solid ${colors.hair}`)};
        border-radius: 12px;
        transition: background-color ${motion.hover}, border-color ${motion.hover}, inset ${motion.press};
    }

    /* Indicator, label and sub-line */
    .content {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        padding: 30px 30px 0;
        transition: transform ${motion.press};
    }

    /* Hover: white cap with an ink outline */
    &:hover:not(:disabled) .cap {   /* :hover = mouse over; :not(:disabled) = only when enabled */
        background-color: ${colors.capHover};
        border-color: ${(props) => (props.$active ? colors.orange : colors.ink)};
    }

    /* Pressed: cap shrinks 2 px and darkens, content drops 1 px */
    &:active:not(:disabled) .cap {   /* :active = being pressed; :not(:disabled) = only when enabled */
        inset: 14px;
        background-color: ${colors.capPress};
    }

    &:active:not(:disabled) .content {   /* :active = being pressed; :not(:disabled) = only when enabled */
        transform: translateY(1px);
    }

    &:disabled {   /* :disabled = turned off */
        opacity: 0.4;
    }
`;

/* Small symbol at the top of the key */
const Indicator = styled.span`
    height: 14px;
    font-size: 18px;
    line-height: 14px;
`;

/* Key name */
const Label = styled.span`
    margin-top: auto;
    font-size: 13px;
`;

/* Grey line under the name */
const Sub = styled.span`
    margin-bottom: 26px;
    color: ${colors.mute};
    font-size: 11px;
`;

/* Dark seam around a row of four keys */
export const KeyRow = styled.div`
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 3px;
    padding: 3px;
    background-color: ${colors.seam};
    border-radius: 10px;
`;

type KeyProps = {
    label: string;
    sub?: string;
    indicator?: React.ReactNode;
    active?: boolean;
    disabled?: boolean;
    onClick: () => void;
};

// Function key used on the game page
export default function Key({ label, sub, indicator, active, disabled, onClick }: KeyProps) {
    return (
        <KeyButton $active={active} disabled={disabled} onClick={onClick} aria-pressed={active}>
            <span className="cap" />
            <span className="content">
                <Indicator>{indicator}</Indicator>
                <Label>{label}</Label>
                {sub && <Sub>{sub}</Sub>}
            </span>
        </KeyButton>
    );
}
