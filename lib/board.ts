// by Wayne

import {Rank} from "@/lib/enums/Rank";
import {Color} from "@/lib/enums/Color";
import {Piece} from "@/lib/types/Piece";


export const BOARD_SIZE = 8;


const kingRow = [
    { kind: Rank.ROOK, color: Color.BLACK },
    { kind: Rank.HORSE, color: Color.BLACK },
    { kind: Rank.BISHOP, color: Color.BLACK },
    { kind: Rank.QUEEN, color: Color.BLACK },
    { kind: Rank.KING, color: Color.BLACK },
    { kind: Rank.BISHOP, color: Color.BLACK },
    { kind: Rank.HORSE, color: Color.BLACK },
    { kind: Rank.ROOK, color: Color.BLACK },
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
        pawnRow.push({kind: Rank.PAWN, color: Color.BLACK});
        emptyRow.push({kind: Rank.EMPTY, color: Color.BLACK});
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