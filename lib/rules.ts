// ==================================================================
// Dice Chess · lib/rules.ts
// PORT FOR: Wayne (chess logic)
// Temporary version written by Siyu so the UI can be tested.
//
// What Wayne needs to do:
//   - Replace the inside of legalMoves() with the full chess rules
//     (check, castling, en passant, ...).
//   - Keep both function names, arguments and return types the same.
//     The UI (green dots / dashed rings) and the server (move check)
//     both call these, so nothing else has to change.
// ==================================================================

import { Board, Duel, colorOf, parseSquare, squareName } from "@/lib/game";

/**
 * All squares the piece on `from` may move to.
 *
 * @param board  8x8 board, row 0 = rank 8, column 0 = file a
 * @param from   square of the piece, e.g. "e2"
 * @returns      target squares, e.g. ["e3", "e4"]. Empty if no piece.
 *
 * Used by: components/game/GameClient.tsx (highlights),
 *          lib/mock.ts sendMove (server-side check)
 */
export function legalMoves(board: Board, from: string): string[] {
    const [r, c] = parseSquare(from);
    const cell = board[r]?.[c];
    const me = cell ? colorOf(cell) : null;

    if (!cell || !me) {
        return [];
    }

    const kind = cell.toUpperCase();
    const out: string[] = [];

    const inside = (y: number, x: number) => y >= 0 && y < 8 && x >= 0 && x < 8;

    // Add one target square; returns true if a sliding piece may keep going
    const add = (y: number, x: number) => {
        if (!inside(y, x)) {
            return false;
        }
        const other = colorOf(board[y][x]);
        if (other === me) {
            return false;
        }
        out.push(squareName(y, x));
        return other === null;
    };

    // Bishop / rook / queen: keep going in each direction until blocked
    const slide = (directions: number[][]) => {
        for (const [dy, dx] of directions) {
            let y = r + dy;
            let x = c + dx;
            while (add(y, x)) {
                y += dy;
                x += dx;
            }
        }
    };

    const straight = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const diagonal = [[1, 1], [1, -1], [-1, 1], [-1, -1]];

    // Pawn: one forward (two from the start row), capture diagonally
    if (kind === "P") {
        const dir = me === "white" ? -1 : 1;
        const startRow = me === "white" ? 6 : 1;

        if (inside(r + dir, c) && board[r + dir][c] === ".") {
            out.push(squareName(r + dir, c));
            if (r === startRow && board[r + 2 * dir][c] === ".") {
                out.push(squareName(r + 2 * dir, c));
            }
        }

        for (const dx of [-1, 1]) {
            const y = r + dir;
            const x = c + dx;
            if (inside(y, x) && colorOf(board[y][x]) && colorOf(board[y][x]) !== me) {
                out.push(squareName(y, x));
            }
        }
    }

    // Knight: L-shaped jumps
    if (kind === "N") {
        const jumps = [[2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]];
        for (const [dy, dx] of jumps) {
            add(r + dy, c + dx);
        }
    }

    if (kind === "B") {
        slide(diagonal);
    }

    if (kind === "R") {
        slide(straight);
    }

    if (kind === "Q") {
        slide([...straight, ...diagonal]);
    }

    // King: one step in any direction
    if (kind === "K") {
        for (const [dy, dx] of [...straight, ...diagonal]) {
            add(r + dy, c + dx);
        }
    }

    return out;
}

/**
 * Dice duel for one capture.
 * Attacker rolls two dice and keeps the higher; defender rolls one.
 * Lower roll loses its piece, a tie cancels the move.
 *
 * Must run on the SERVER so players can't cheat.
 */
export function rollDuel(): Omit<Duel, "from" | "to" | "attacker"> {
    const roll = () => 1 + Math.floor(Math.random() * 6);

    const attackerDice = [roll(), roll()];
    const defenderDice = [roll()];

    const attack = Math.max(...attackerDice);
    const defend = defenderDice[0];

    let winner: Duel["winner"] = "tie";
    if (attack > defend) {
        winner = "attacker";
    } else if (defend > attack) {
        winner = "defender";
    }

    return { attackerDice, defenderDice, winner };
}
