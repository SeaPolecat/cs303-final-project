"use client";

// Dice Chess · components/Nav.tsx
// Written by Siyu (front end). Top navigation: brand, lobby link, player name + "sign out".

import Link from "next/link";
import styled, { css } from "styled-components";
import { signOutNow } from "@/lib/authActions";
import { colors, motion } from "@/lib/theme";

/* Top bar: items in a row, brand mark on the far right */
const Bar = styled.nav`
    display: flex;
    align-items: flex-start;
    gap: 56px;
    min-height: 120px;
    padding: 26px 48px 0;
`;

/* Shared look of a nav item (link or button) */
const itemStyle = css<{ $current?: boolean }>`
    display: flex;
    align-items: flex-start;
    gap: 16px;
    color: ${(props) => (props.$current ? colors.orange : colors.ink)};

    svg {
        flex: none;
        width: 48px;
        height: 48px;
        margin-top: 8px;
    }

    svg .fill-on-hover {
        transition: fill ${motion.hover};
    }

    /* Hover: underline grows under the title, one icon cell fills orange */
    &:hover .title::after {   /* :hover = mouse over; ::after = extra shape drawn by CSS */
        transform: scaleX(1);
    }

    &:hover svg .fill-on-hover {   /* :hover = mouse over */
        fill: ${colors.orange};
    }

    &:active {   /* :active = being pressed */
        opacity: 0.7;
        transform: translateY(1px);
    }
`;

/* One nav entry: thin pictogram + lowercase title + tiny sub-line (TE style) */
const Item = styled(Link)<{ $current?: boolean }>`
    ${itemStyle}
`;

/* Same look, as a button (sign out) */
const ItemButton = styled.button<{ $current?: boolean }>`
    ${itemStyle}
    text-align: left;
`;

/* Nav title with a hidden underline */
const Title = styled.span`
    position: relative;
    display: inline-block;
    font-size: 26px;
    font-weight: 300;
    letter-spacing: -0.01em;
    line-height: 1.2;

    &::after {   /* ::after = extra shape drawn by CSS */
        content: "";
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 1px;
        background-color: currentColor;
        transform: scaleX(0);
        transform-origin: left;
        transition: transform ${motion.hover};
    }
`;

/* Small grey line under a title */
const Sub = styled.span`
    display: block;
    color: ${colors.mute};
    font-size: 12px;
    line-height: 15px;
`;

/* Pushes the next items to the right */
const Spacer = styled.span`
    flex: 1;
`;

/* Brand mark: die + circle */
const BrandSvg = styled.svg`
    width: 128px;
    height: 76px;
    color: ${colors.ink};
`;

// Thin line style shared by every icon
const stroke = { stroke: "currentColor", strokeWidth: 1.2, fill: "none" } as const;

// Brand mark (also used on the login page)
export function Mark() {
    return (
        <BrandSvg viewBox="0 0 128 76" aria-hidden>
            <rect x="1" y="9" width="58" height="58" rx="10" {...stroke} />
            <circle cx="18" cy="26" r="4" {...stroke} />
            <circle cx="30" cy="38" r="4" {...stroke} />
            <circle cx="42" cy="50" r="4" {...stroke} />
            <circle cx="96" cy="38" r="29" {...stroke} />
            <path d="M96 20V56M78 38H114" {...stroke} />
        </BrandSvg>
    );
}

type NavProps = {
    player: string;          // signed-in player's name (from Ethan's sign-in)
    current?: "lobby";
    tables?: number;
};

// Top navigation: brand, lobby, and who you are (click to sign out)
export default function Nav({ player, current, tables }: NavProps) {

    // "3 open tables" under the lobby link
    let tablesText = "all open tables";
    if (tables !== undefined) {
        tablesText = `${tables} open table${tables === 1 ? "" : "s"}`;
    }

    return (
        <Bar>

            {/* Brand: back to the lobby */}
            <Item href="/">
                <span>
                    <Title className="title">dice chess</Title>
                    <Sub>every capture is a duel</Sub>
                </span>
            </Item>

            {/* Lobby */}
            <Item href="/" $current={current === "lobby"}>
                <svg viewBox="0 0 48 48">
                    <rect x="1" y="1" width="46" height="46" {...stroke} />
                    <rect className="fill-on-hover" x="8" y="8" width="13" height="13" {...stroke} />
                    <rect x="27" y="8" width="13" height="13" {...stroke} />
                    <rect x="8" y="27" width="13" height="13" {...stroke} />
                    <rect x="27" y="27" width="13" height="13" {...stroke} />
                </svg>
                <span>
                    <Title className="title">lobby</Title>
                    <Sub>{tablesText}</Sub>
                </span>
            </Item>

            <Spacer />

            {/* Player name: click to sign out */}
            {player && (
                <ItemButton type="button" title="Sign out" onClick={() => signOutNow()}>
                    <svg viewBox="0 0 48 48">
                        <circle cx="24" cy="24" r="23" {...stroke} />
                        <circle className="fill-on-hover" cx="24" cy="19" r="7" {...stroke} />
                        <path d="M11 39C14 31 34 31 37 39" {...stroke} />
                    </svg>
                    <span>
                        <Title className="title">{player}</Title>
                        <Sub>sign out</Sub>
                    </span>
                </ItemButton>
            )}

            <Mark />

        </Bar>
    );
}
