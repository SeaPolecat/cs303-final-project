// by Yi Ji (Wayne) Wang

import {Rank} from "@/lib/enums/Rank";
import {Color} from "@/lib/enums/Color";
import {Piece} from "@/lib/types/Piece";


export const BOARD_SIZE = 8;


// a row of starting pieces containing the king
const kingRow = [
    { rank: Rank.ROOK, color: Color.BLACK },
    { rank: Rank.HORSE, color: Color.BLACK },
    { rank: Rank.BISHOP, color: Color.BLACK },
    { rank: Rank.QUEEN, color: Color.BLACK },
    { rank: Rank.KING, color: Color.BLACK },
    { rank: Rank.BISHOP, color: Color.BLACK },
    { rank: Rank.HORSE, color: Color.BLACK },
    { rank: Rank.ROOK, color: Color.BLACK },
]


// takes a row of pieces and flips their colors
function flipRowColors(row: Piece[]) {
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


// creates a new board of pieces
export function makeBoard() {
    const board = [];

    const pawnRow = []; // a row of pawns
    const emptyRow = []; // an empty row

    // place the 2 black rows
    for (let i = 0; i < BOARD_SIZE; i++) {
        pawnRow.push({rank: Rank.PAWN, color: Color.BLACK});
        emptyRow.push({rank: Rank.EMPTY, color: Color.BLACK});
    }
    board.push(structuredClone(kingRow));
    board.push(structuredClone(pawnRow));

    // place the 4 empty rows in the middle
    for (let i = 0; i < BOARD_SIZE - 4; i++) {
        board.push(structuredClone(emptyRow));
    }

    // place the 2 white rows
    board.push(flipRowColors(structuredClone(pawnRow)));
    board.push(flipRowColors(structuredClone(kingRow)));

    return board;
}