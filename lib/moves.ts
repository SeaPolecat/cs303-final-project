// by Wayne

import {Piece} from "@/lib/types/piece";
import {BOARD_SIZE} from "@/lib/board";
import {Kind} from "@/lib/enums/kind";
import {Position} from "@/lib/types/position";
// import {revalidatePath} from "next/cache";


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
    let moves: Position[] = [];

    console.log(piece.kind);
    console.log(pos);

    if (piece.kind === Kind.ROOK) {
        moves = moves.concat(generateUpDownMoves(pos));
    }

    console.log(moves);

    return moves;
}