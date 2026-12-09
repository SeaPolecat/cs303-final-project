// by Wayne

import {Kind} from "@/lib/enums/kind";
import {Color} from "@/lib/enums/color";
import {Piece} from "@/lib/types/piece";


export let board: Piece[][] = [];
export const BOARD_SIZE = 8;


const kingRow = [
    { kind: Kind.ROOK, color: Color.BLACK },
    { kind: Kind.HORSE, color: Color.BLACK },
    { kind: Kind.BISHOP, color: Color.BLACK },
    { kind: Kind.QUEEN, color: Color.BLACK },
    { kind: Kind.KING, color: Color.BLACK },
    { kind: Kind.BISHOP, color: Color.BLACK },
    { kind: Kind.HORSE, color: Color.BLACK },
    { kind: Kind.ROOK, color: Color.BLACK },
]


function flipRowColor(row: Piece[]) {
    const newRow = structuredClone(row);

    for (let i = 0; i < newRow.length; i++) {
        if (newRow[i].color === Color.WHITE) {
            newRow[i].color = Color.BLACK
        } else {
            newRow[i].color = Color.WHITE
        }
    }
    return newRow;
}


function printBoard() {
    let str = ''

    for (let i = 0; i < BOARD_SIZE; i++) {
        let row = '';

        for (let j = 0; j < BOARD_SIZE; j++) {
            if (board[i][j].kind === Kind.EMPTY) {
                row += '[__] ';
            } else {
                row += '[' + board[i][j].color + board[i][j].kind + '] ';
            }
        }

        str += row + '\n';
    }
    console.log(str);
}


export function makeBoard() {
    board = [];

    const pawnRow = [];
    const emptyRow = [];

    for (let i = 0; i < BOARD_SIZE; i++) {
        pawnRow.push({kind: Kind.PAWN, color: Color.BLACK});
        emptyRow.push({kind: Kind.EMPTY, color: Color.BLACK});
    }

    board.push(kingRow);
    board.push(pawnRow);

    for (let i = 0; i < BOARD_SIZE - 4; i++) {
        board.push(emptyRow);
    }

    board.push(flipRowColor(pawnRow));
    board.push(flipRowColor(kingRow));

    return board;
}


// npx tsx lib/board.ts to test this file
// makeBoard();
// printBoard();