"use client";

// Dice Chess · components/game/ChessBoard.tsx
// Written by Siyu (front end). 8x8 board of keys with all square states (selected, move, duel, ...).

import styled, { css, keyframes } from "styled-components";
import { Board as BoardData, Color, FILES, PIECE_NAME, colorOf, squareName } from "@/lib/game";
import { colors, fonts } from "@/lib/theme";

// Filled glyphs for every piece; white pieces get a white fill with an ink outline
const GLYPH: Record<string, string> = {
    K: "♚",
    Q: "♛",
    R: "♜",
    B: "♝",
    N: "♞",
    P: "♟",
};

/* Board with rank numbers on the left and file letters below */
const Wrap = styled.div`
    display: grid;
    grid-template-columns: 22px auto;
    grid-template-rows: auto 22px;
`;

/* Rank numbers 8..1 */
const Ranks = styled.div`
    display: flex;
    flex-direction: column;
    justify-content: space-around;
    padding: 3px 0;
    color: ${colors.mute};
    font-family: ${fonts.mono};
    font-size: 11px;
`;

/* File letters a..h */
const Files = styled.div`
    grid-column: 2;
    display: flex;
    justify-content: space-around;
    align-items: end;
    padding: 0 3px;
    color: ${colors.mute};
    font-family: ${fonts.mono};
    font-size: 11px;
`;

/* 8x8 keys with dark seams between them */
const Grid = styled.div<{ $busy: boolean }>`
    display: grid;
    grid-template-columns: repeat(8, 62px);
    grid-auto-rows: 62px;
    gap: 3px;
    padding: 3px;
    background-color: ${colors.seam};
    border-radius: 8px;

    ${(props) => props.$busy && css`
        & > div {
            cursor: wait;
        }
    `}
`;

// Small animations (styled-components keyframes)

/* Pop: selected square grows a little, then settles */
const pop = keyframes`
    from { transform: scale(1.08); }
    to { transform: scale(1); }
`;

/* Fade in: legal-move dots and rings */
const fadeIn = keyframes`
    from { opacity: 0; }
    to { opacity: 1; }
`;

/* Red flash: illegal move */
const flash = keyframes`
    0%, 100% { box-shadow: none; }
    40% { box-shadow: inset 0 0 0 100px rgba(229, 67, 42, 0.25); }
`;

type SquareState = {
    $dark: boolean;
    $own: boolean;        // your piece on your turn (hoverable)
    $locked: boolean;     // a piece you can't use right now
    $last: boolean;       // part of the last move
    $selected: boolean;
    $move: boolean;       // legal empty target
    $duel: boolean;       // legal capture target
    $illegal: boolean;    // server rejected a move here
    $attacker: boolean;   // duel colours
    $defender: boolean;
};

// Background colour of a square
function squareColor(props: SquareState): string {
    if (props.$attacker) {
        return colors.orange;
    }
    if (props.$defender) {
        return colors.blue;
    }
    return props.$dark ? colors.squareDark : colors.cap;
}

// Mouse cursor of a square
function squareCursor(props: SquareState): string {
    if (props.$own || props.$move || props.$duel) {
        return "pointer";
    }
    return props.$locked ? "not-allowed" : "default";
}

/* One board key. States follow the Figma interaction spec. */
const Square = styled.div<SquareState>`
    position: relative;
    display: grid;
    place-items: center;
    background-color: ${(props) => squareColor(props)};
    border-radius: 4px;
    cursor: ${(props) => squareCursor(props)};
    transition: background-color 100ms ease-out, box-shadow 100ms ease-out;

    /* Hover your own piece: white cap + ink outline */
    ${(props) => props.$own && css`
        &:hover {   /* :hover = mouse over */
            background-color: ${colors.capHover};
            box-shadow: inset 0 0 0 1px ${colors.ink};
        }
    `}

    /* Last move: light orange tint */
    ${(props) => props.$last && css`
        &::before {   /* ::before = extra shape drawn by CSS */
            content: "";
            position: absolute;
            inset: 0;
            background-color: ${colors.orange};
            border-radius: 4px;
            opacity: 0.16;
        }
    `}

    /* Selected piece: orange frame that pops in */
    ${(props) => props.$selected && css`
        box-shadow: inset 0 0 0 3px ${colors.orange};
        animation: ${pop} 160ms cubic-bezier(0.2, 0.8, 0.2, 1);
    `}

    /* Legal move: green dot, grows on hover */
    ${(props) => props.$move && css`
        &::after {   /* ::after = extra shape drawn by CSS */
            content: "";
            position: absolute;
            width: 12px;
            height: 12px;
            background-color: ${colors.green};
            border-radius: 50%;
            animation: ${fadeIn} 160ms ease-out both;
            transition: transform 100ms ease-out;
        }

        &:hover {   /* :hover = mouse over */
            background-image: linear-gradient(rgba(34, 184, 102, 0.16), rgba(34, 184, 102, 0.16));
        }

        &:hover::after {   /* :hover = mouse over; ::after = extra shape drawn by CSS */
            transform: scale(1.33);
        }
    `}

    /* Capture target: dashed orange ring, solid on hover */
    ${(props) => props.$duel && css`
        &::after {   /* ::after = extra shape drawn by CSS */
            content: "";
            position: absolute;
            inset: 7px;
            border: 2px dashed ${colors.orange};
            border-radius: 50%;
            animation: ${fadeIn} 160ms ease-out both;
        }

        &:hover {   /* :hover = mouse over */
            background-image: linear-gradient(rgba(255, 90, 31, 0.18), rgba(255, 90, 31, 0.18));
        }

        &:hover::after {   /* :hover = mouse over; ::after = extra shape drawn by CSS */
            inset: 5px;
            border: 2.5px solid ${colors.orange};
        }
    `}

    /* Illegal move: red flash twice */
    ${(props) => props.$illegal && css`
        animation: ${flash} 400ms ease-out 2;
    `}
`;

// Outline around a piece glyph: light on coloured duel squares, ink otherwise
function pieceOutline(props: { $white: boolean; $onColor: boolean }): string {
    if (props.$onColor) {
        return `1.2px ${colors.cap}`;
    }
    return props.$white ? `1.4px ${colors.ink}` : `1.2px ${colors.ink}`;
}

/* Chess piece glyph */
const Piece = styled.span<{ $white: boolean; $onColor: boolean }>`
    color: ${(props) => (props.$onColor || props.$white ? colors.cap : colors.ink)};
    font-family: ${fonts.symbols};
    font-size: 40px;
    line-height: 1;
    user-select: none;
    -webkit-text-stroke: ${(props) => pieceOutline(props)};
    paint-order: stroke fill;
`;

type ChessBoardProps = {
    board: BoardData | null;
    flipped: boolean;              // black at the bottom
    me: Color | null;
    canMove: boolean;              // it's your turn
    busy: boolean;                 // waiting for the server
    selected: string | null;
    targets: string[];             // legal squares for the selected piece
    lastMove: string[] | null;
    illegalSquare: string | null;
    duel: { from: string; to: string } | null;
    onSquare: (square: string) => void;
};

// The 8x8 board
export default function ChessBoard(props: ChessBoardProps) {
    const { board, flipped, me, canMove, busy, selected, targets, lastMove, illegalSquare, duel, onSquare } = props;

    // Row / column order, reversed when the board is flipped
    const order = [0, 1, 2, 3, 4, 5, 6, 7];
    const rows = flipped ? [...order].reverse() : order;
    const cols = flipped ? [...order].reverse() : order;

    return (
        <Wrap>

            {/* Rank numbers */}
            <Ranks>
                {rows.map((r) => <span key={r}>{8 - r}</span>)}
            </Ranks>

            {/* Squares */}
            <Grid $busy={busy} role="grid" aria-label="Chess board">
                {rows.map((r) => cols.map((c) => {
                    const sq = squareName(r, c);
                    const cell = board ? board[r][c] : ".";
                    const side = cell === "." ? null : colorOf(cell);

                    const own = canMove && side === me;
                    const isTarget = targets.includes(sq);
                    const attacker = duel?.from === sq;
                    const defender = duel?.to === sq;
                    const label = cell === "." ? "empty" : `${side} ${PIECE_NAME[cell.toUpperCase()]}`;

                    return (
                        <Square
                            key={sq}
                            role="gridcell"
                            aria-label={`${sq} ${label}`}
                            onClick={() => onSquare(sq)}
                            $dark={(r + c) % 2 === 1}
                            $own={own}
                            $locked={!own && cell !== "." && !isTarget}
                            $last={!!lastMove?.includes(sq) && !duel}
                            $selected={selected === sq}
                            $move={isTarget && cell === "."}
                            $duel={isTarget && cell !== "."}
                            $illegal={illegalSquare === sq}
                            $attacker={attacker}
                            $defender={defender}
                        >
                            {cell !== "." && (
                                <Piece $white={side === "white"} $onColor={attacker || defender}>
                                    {GLYPH[cell.toUpperCase()]}
                                </Piece>
                            )}
                        </Square>
                    );
                }))}
            </Grid>

            {/* File letters */}
            <Files>
                {cols.map((c) => <span key={c}>{FILES[c]}</span>)}
            </Files>

        </Wrap>
    );
}
