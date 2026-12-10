// by Yi Ji (Wayne) Wang

import {Piece} from "@/lib/types/Piece";
import {BOARD_SIZE} from "@/lib/board";
import {Rank} from "@/lib/enums/Rank";
import {Position} from "@/lib/types/Position";
import {Color} from "@/lib/enums/Color";


export function containsMove(m1s: Position[], m2: Position) {
    return m1s.some((m1) => m1.x === m2.x && m1.y === m2.y);
}


export function samePos(pos1: Position, pos2: Position) {
    return pos1.x === pos2.x && pos1.y === pos2.y;
}


function validateMove(board: Piece[][], moves: Position[], start: Position, end: Position) {
    if (end.x >= BOARD_SIZE || end.x < 0 || end.y >= BOARD_SIZE || end.y < 0) {
        return true;

    } else if (!samePos(start, end)) {
        const myPiece = board[start.y][start.x];
        const enemyPiece = board[end.y][end.x];

        if (enemyPiece.rank == Rank.EMPTY) {
            if (myPiece.rank === Rank.PAWN && start.x !== end.x) {
                return true;
            }
            moves.push({x: end.x, y: end.y});
            return false;

        } else if(myPiece.color == enemyPiece.color) {
            return true;

        } else if(myPiece.color != enemyPiece.color) {
            if (myPiece.rank === Rank.PAWN && start.x === end.x) {
                return true;
            }
            moves.push({x: end.x, y: end.y});
            return true;
        }

    } else {
        return false;
    }
}


function generateCrossMoves(board: Piece[][], moves: Position[], start: Position) {
    let temp: Position = structuredClone(start);
    while (true) {
        if (validateMove(board, moves, start, {x: temp.x, y: temp.y})) {
            break;
        }
        temp.x += 1;
    }

    temp = structuredClone(start);
    while (true) {
        if (validateMove(board, moves, start, {x: temp.x, y: temp.y})) {
            break;
        }
        temp.x -= 1;
    }

    temp = structuredClone(start);
    while (true) {
        if (validateMove(board, moves, start, {x: temp.x, y: temp.y})) {
            break;
        }
        temp.y += 1;
    }

    temp = structuredClone(start);
    while (true) {
        if (validateMove(board, moves, start, {x: temp.x, y: temp.y})) {
            break;
        }
        temp.y -= 1;
    }
}


function generateDiagonalMoves(board: Piece[][], moves: Position[], start: Position) {
    let temp: Position = structuredClone(start);
    while (true) {
        if (validateMove(board, moves, start, {x: temp.x, y: temp.y})) {
            break;
        }
        temp.x += 1;
        temp.y += 1;
    }

    temp = structuredClone(start);
    while (true) {
        if (validateMove(board, moves, start, {x: temp.x, y: temp.y})) {
            break;
        }
        temp.x -= 1;
        temp.y -= 1;
    }

    temp = structuredClone(start);
    while (true) {
        if (validateMove(board, moves, start, {x: temp.x, y: temp.y})) {
            break;
        }
        temp.x += 1;
        temp.y -= 1;
    }

    temp = structuredClone(start);
    while (true) {
        if (validateMove(board, moves, start, {x: temp.x, y: temp.y})) {
            break;
        }
        temp.x -= 1;
        temp.y += 1;
    }
}


function generateKingMoves(board: Piece[][], moves: Position[], start: Position) {
    const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [1, 1],
        [-1, -1],
        [1, -1],
        [-1, 1]
    ]
    dirs.forEach((dir) => {
        validateMove(board, moves, start, {x: start.x+dir[0], y: start.y+dir[1]});
    })
}


function generateHorseMoves(board: Piece[][], moves: Position[], start: Position) {
    const dirs = [
        [2, 1],
        [2, -1],
        [-2, 1],
        [-2, -1],
        [1, 2],
        [-1, 2],
        [1, -2],
        [-1, -2]
    ]
    dirs.forEach((dir) => {
        validateMove(board, moves, start, {x: start.x+dir[0], y: start.y+dir[1]});
    })
}


function generatePawnMoves(board: Piece[][], moves: Position[], start: Position) {
    const myPiece = board[start.y][start.x];

    if (myPiece.color === Color.WHITE) {
        const dirs = [
            [0, -1],
            [1, -1],
            [-1, -1]
        ]
        dirs.forEach((dir) => {
            validateMove(board, moves, start, {x: start.x+dir[0], y: start.y+dir[1]});
        })
        if (start.y === 6) {
            for (let i = 1; i < 3; i++) {
                if (validateMove(board, moves, start, {x: start.x, y: start.y-i})) {
                    break;
                }
            }
        }

    } else {
        const dirs = [
            [0, 1],
            [1, 1],
            [-1, 1]
        ]
        dirs.forEach((dir) => {
            validateMove(board, moves, start, {x: start.x+dir[0], y: start.y+dir[1]});
        })
        if (start.y === 1) {
            for (let i = 1; i < 3; i++) {
                if (validateMove(board, moves, start, {x: start.x, y: start.y+i})) {
                    break;
                }
            }
        }
    }
}


export function generateMoves(board: Piece[][], start: Position) {
    const moves: Position[] = [];
    const myPiece = board[start.y][start.x];

    console.log(myPiece.rank);
    console.log(start);

    if (myPiece.rank === Rank.ROOK) {
        generateCrossMoves(board, moves, start);

    } else if (myPiece.rank === Rank.BISHOP) {
        generateDiagonalMoves(board, moves, start);

    } else if (myPiece.rank === Rank.QUEEN) {
        generateCrossMoves(board, moves, start);
        generateDiagonalMoves(board, moves, start);

    } else if (myPiece.rank === Rank.KING) {
        generateKingMoves(board, moves, start);

    } else if (myPiece.rank === Rank.HORSE) {
        generateHorseMoves(board, moves, start);

    } else if (myPiece.rank === Rank.PAWN) {
        generatePawnMoves(board, moves, start);
    }

    console.log(moves);

    return moves;
}