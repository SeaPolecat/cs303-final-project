// by Wayne

import {Piece} from "@/lib/types/piece";
import {BOARD_SIZE} from "@/lib/board";
import {Kind} from "@/lib/enums/kind";
import {Position} from "@/lib/types/position";
import {Color} from "@/lib/enums/color";


function samePos(pos1: Position, pos2: Position) {
    return pos1.x === pos2.x && pos1.y === pos2.y;
}


function addMove(moves: Position[], move: Position) {
    if (move.x < BOARD_SIZE && move.x >= 0 && move.y < BOARD_SIZE && move.y >= 0) {
        moves.push({x: move.x, y: move.y});
    }
}


function generateCrossMoves(moves: Position[], pos: Position) {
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
}


function generateDiagonalMoves(moves: Position[], pos: Position) {
    let start: Position = structuredClone(pos);
    while (start.x < BOARD_SIZE && start.y < BOARD_SIZE) {
        if (!samePos(start, pos)) {
            moves.push({x: start.x, y: start.y})
        }
        start.x += 1;
        start.y += 1;
    }

    start = structuredClone(pos);
    while (start.x >= 0 && start.y >= 0) {
        if (!samePos(start, pos)) {
            moves.push({x: start.x, y: start.y})
        }
        start.x -= 1;
        start.y -= 1;
    }

    start = structuredClone(pos);
    while (start.x < BOARD_SIZE && start.y >= 0) {
        if (!samePos(start, pos)) {
            moves.push({x: start.x, y: start.y})
        }
        start.x += 1;
        start.y -= 1;
    }

    start = structuredClone(pos);
    while (start.x >= 0 && start.y < BOARD_SIZE) {
        if (!samePos(start, pos)) {
            moves.push({x: start.x, y: start.y})
        }
        start.x -= 1;
        start.y += 1;
    }
}


function generateKingMoves(moves: Position[], pos: Position) {
    addMove(moves, {x: pos.x+1, y: pos.y});
    addMove(moves, {x: pos.x-1, y: pos.y});
    addMove(moves, {x: pos.x, y: pos.y+1});
    addMove(moves, {x: pos.x, y: pos.y-1});
    addMove(moves, {x: pos.x+1, y: pos.y+1});
    addMove(moves, {x: pos.x-1, y: pos.y-1});
    addMove(moves, {x: pos.x+1, y: pos.y-1});
    addMove(moves, {x: pos.x-1, y: pos.y+1});
}


function generateHorseMoves(moves: Position[], pos: Position) {
    addMove(moves, {x: pos.x+2, y: pos.y+1});
    addMove(moves, {x: pos.x+2, y: pos.y-1});
    addMove(moves, {x: pos.x-2, y: pos.y+1});
    addMove(moves, {x: pos.x-2, y: pos.y-1});
    addMove(moves, {x: pos.x+1, y: pos.y+2});
    addMove(moves, {x: pos.x-1, y: pos.y+2});
    addMove(moves, {x: pos.x+1, y: pos.y-2});
    addMove(moves, {x: pos.x-1, y: pos.y-2});
}


function generatePawnMoves(moves: Position[], piece: Piece, pos: Position) {
    if (piece.color === Color.WHITE) {
        addMove(moves, {x: pos.x, y: pos.y-1});
    } else {
        addMove(moves, {x: pos.x, y: pos.y+1});
    }
}


export function generateMoves(piece: Piece, pos: Position) {
    const moves: Position[] = [];

    console.log(piece.kind);
    console.log(pos);

    if (piece.kind === Kind.ROOK) {
        generateCrossMoves(moves, pos);

    } else if (piece.kind === Kind.BISHOP) {
        generateDiagonalMoves(moves, pos);

    } else if (piece.kind === Kind.QUEEN) {
        generateCrossMoves(moves, pos);
        generateDiagonalMoves(moves, pos);

    } else if (piece.kind === Kind.KING) {
        generateKingMoves(moves, pos);

    } else if (piece.kind === Kind.HORSE) {
        generateHorseMoves(moves, pos);

    } else if (piece.kind === Kind.PAWN) {
        generatePawnMoves(moves, piece, pos);
    }

    console.log(moves);

    return moves;
}