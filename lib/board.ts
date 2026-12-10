// by Wayne

import {Kind} from "@/lib/enums/kind";
import {Color} from "@/lib/enums/color";
import {Piece} from "@/lib/types/piece";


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


export function makeBoard() {
    const board = [];

    const pawnRow = [];
    const emptyRow = [];

    for (let i = 0; i < BOARD_SIZE; i++) {
        pawnRow.push({kind: Kind.PAWN, color: Color.BLACK});
        emptyRow.push({kind: Kind.EMPTY, color: Color.BLACK});
    }

    board.push(structuredClone(kingRow));
    board.push(structuredClone(pawnRow));

    for (let i = 0; i < BOARD_SIZE - 4; i++) {
        board.push(structuredClone(emptyRow));
    }

    board.push(flipRowColor(structuredClone(pawnRow)));
    board.push(flipRowColor(structuredClone(kingRow)));

    return board;
}