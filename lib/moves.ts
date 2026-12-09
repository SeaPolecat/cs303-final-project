// by Wayne

import {Piece} from "@/lib/types/piece";
import {board, BOARD_SIZE} from "@/lib/board";
import {Kind} from "@/lib/enums/kind";


export type Position = {
    x: number,
    y: number,
}


function generateUpDownMoves(pos: Position) {
    const moves: Position[] = [];

    for (let i = 0; i < BOARD_SIZE; i++) {
        if (i === pos.x) {
            continue;
        }
        moves.push({x: i, y: pos.y})
    }
    for (let i = 0; i < BOARD_SIZE; i++) {
        if (i === pos.y) {
            continue;
        }
        moves.push({x: pos.x, y: i})
    }
    return moves
}


export function generateMoves(piece: Piece, pos: Position) {
    const moves: Position[] = [];

    if (piece.kind === Kind.ROOK) {
        moves.concat(generateUpDownMoves(pos))
    }
    return moves;
}