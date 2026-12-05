"use client";

// Dice Chess · components/ui.tsx
// Written by Siyu (front end). Shared UI pieces: Page, OLED screen parts, Button, TextButton, Field.

import styled, { css } from "styled-components";
import { colors, fonts, motion } from "@/lib/theme";

// Shared building blocks used on several pages

/* Full-height page column */
export const Page = styled.main`
    min-height: 100vh;
    display: flex;
    flex-direction: column;
`;

/* ---------- OLED screen ---------- */

/* Black screen with rounded corners */
export const Oled = styled.div`
    display: block;
    position: relative;
    overflow: hidden;
    background-color: ${colors.oled};
    color: ${colors.oledInk};
    border-radius: 12px;
`;

/* Small dot-matrix label at the top of a screen */
export const OledLabel = styled.div<{ $size?: number; $color?: string }>`
    display: block;
    color: ${(props) => props.$color ?? colors.oledDim};
    font-family: ${fonts.dot};
    font-size: ${(props) => props.$size ?? 18}px;
    font-weight: 700;
    letter-spacing: 0.06em;
`;

/* Big dot-matrix line */
export const OledBig = styled.div<{ $size?: number; $color?: string }>`
    display: block;
    color: ${(props) => props.$color ?? colors.oledInk};
    font-family: ${fonts.dot};
    font-size: ${(props) => props.$size ?? 64}px;
    font-weight: 900;
    line-height: 1;
`;

/* Small mono text on a screen */
export const OledCode = styled.p<{ $color?: string }>`
    color: ${(props) => props.$color ?? colors.oledInk};
    font-family: ${fonts.mono};
    font-size: 12px;
    line-height: 1.6;
`;

/* Thin line on a screen */
export const OledRule = styled.div`
    height: 1px;
    background-color: ${colors.oledDim};
`;

/* Bottom part of a screen: thin rule, then text */
export const OledFooter = styled.div`
    margin-top: auto;
    padding-top: 14px;
    border-top: 1px solid ${colors.oledDim};
`;

/* ---------- Buttons ---------- */

/* Dark button: hover lightens, press shrinks a little */
export const Button = styled.button<{ $wide?: boolean }>`
    display: inline-flex;
    justify-content: center;
    align-items: center;
    gap: 8px;
    width: ${(props) => (props.$wide ? "100%" : "auto")};
    height: ${(props) => (props.$wide ? 56 : 48)}px;
    padding: 0 22px;
    background-color: ${colors.ink};
    color: ${colors.cap};
    font-size: ${(props) => (props.$wide ? 16 : 15)}px;
    border-radius: 10px;
    transition: background-color ${motion.hover}, transform ${motion.press};

    .arrow {
        transition: transform ${motion.hover};
    }

    &:hover:not(:disabled) {   /* :hover = mouse over; :not(:disabled) = only when enabled */
        background-color: ${colors.inkSoft};
    }

    &:hover:not(:disabled) .arrow {   /* :hover = mouse over; :not(:disabled) = only when enabled */
        transform: translateX(4px);
    }

    &:active:not(:disabled) {   /* :active = being pressed; :not(:disabled) = only when enabled */
        transform: translateY(1px) scale(0.98);
    }

    &:disabled {   /* :disabled = turned off */
        background-color: ${colors.disabled};
        color: ${colors.inkSoft};
        opacity: 0.7;
    }
`;

/* Orange inline link style (shared by the link and the button version) */
const linkStyle = css`
    display: inline-flex;
    gap: 6px;
    color: ${colors.orange};
    font-size: 14px;
    border-bottom: 1px solid transparent;
    transition: gap ${motion.hover}, border-color ${motion.hover};

    &:hover {   /* :hover = mouse over */
        gap: 10px;
        border-bottom-color: ${colors.orange};
    }

    &:active {   /* :active = being pressed */
        opacity: 0.6;
    }
`;

/* Orange text that behaves like a button */
export const TextButton = styled.button`
    ${linkStyle}
`;

/* ---------- Underline input ---------- */

/* Label + input + help line. $error turns the line and label red. */
export const Field = styled.div<{ $error?: boolean }>`
    display: flex;
    flex-direction: column;
    gap: 6px;

    label {
        color: ${(props) => (props.$error ? colors.bad : colors.mute)};
        font-size: 12px;
    }

    input {
        padding: 2px 0 8px;
        background-color: transparent;
        font-size: 28px;
        font-weight: 300;
        letter-spacing: -0.01em;
        border: none;
        border-bottom: ${(props) => (props.$error ? `2px solid ${colors.bad}` : `1px solid ${colors.hair}`)};
        outline: none;
        caret-color: ${colors.orange};
        transition: border-color ${motion.hover};
    }

    input::placeholder {   /* ::placeholder = grey hint text */
        color: ${colors.mute};
    }

    input:hover {   /* :hover = mouse over */
        border-bottom-color: ${(props) => (props.$error ? colors.bad : colors.ink)};
    }

    input:focus {   /* :focus = being typed in */
        padding-bottom: 7px;
        border-bottom: 2px solid ${(props) => (props.$error ? colors.bad : colors.orange)};
    }

    /* Help line keeps its space but only shows with an error */
    .help {
        visibility: ${(props) => (props.$error ? "visible" : "hidden")};
        color: ${colors.bad};
        font-size: 12px;
    }
`;
