// by Yi Ji (Wayne) Wang

import {Piece} from "@/lib/types/Piece";
import {BOARD_SIZE} from "@/lib/board";
import {Rank} from "@/lib/enums/Rank";
import {Position} from "@/lib/types/Position";
import {Color} from "@/lib/enums/Color";


// checks whether a list of positions contains a certain position
// (used for checking if a move is legal)
export function containsPos(p1s: Position[], p2: Position) {
    return p1s.some((p1) => p1.x === p2.x && p1.y === p2.y);
}


// checks whether 2 positions are equal
export function samePos(p1: Position, p2: Position) {
    return p1.x === p2.x && p1.y === p2.y;
}


// checks whether a move (start -> end) is legal.
// returns a dummy value (1) to indicate that we should stop checking moves in a certain direction;
// this return value is useful for pieces that use while loops to validate moves
// (rooks, bishops, queens, pawns on the first move)
function validateMove(board: Piece[][], moves: Position[], start: Position, end: Position) {

    // if end is out of range, stop right away
    if (end.x >= BOARD_SIZE || end.x < 0 || end.y >= BOARD_SIZE || end.y < 0) {
        return 1;

    } else if (!samePos(start, end)) {
        const startPiece = board[start.y][start.x];
        const endPiece = board[end.y][end.x];

        // if this move is on an empty space, we can push it into the legal moves list
        if (endPiece.rank == Rank.EMPTY) {
            // special case with pawns:
            // it can't move to empty squares diagonally, so end here
            if (startPiece.rank === Rank.PAWN && start.x !== end.x) {
                return 1;
            }
            moves.push({x: end.x, y: end.y});

        // if we see a piece with the same color, stop at the square right before it
        // (so don't push this move)
        } else if(startPiece.color == endPiece.color) {
            return 1;

        // if we see an enemy piece, we can push this move, for capturing
        } else if(startPiece.color != endPiece.color) {
            // special case with pawns:
            // it can't capture a piece directly in front of it, so end here
            if (startPiece.rank === Rank.PAWN && start.x === end.x) {
                return 1;
            }
            moves.push({x: end.x, y: end.y});
            return 1;
        }
    }
}


// generates moves for a cross pattern (rooks, queens)
function generateCrossMoves(board: Piece[][], moves: Position[], start: Position) {
    // validate the rightward moves
    let temp: Position = structuredClone(start);
    while (true) {
        if (validateMove(board, moves, start, {x: temp.x, y: temp.y})) {
            break;
        }
        temp.x += 1;
    }

    // validate the leftward moves
    temp = structuredClone(start);
    while (true) {
        if (validateMove(board, moves, start, {x: temp.x, y: temp.y})) {
            break;
        }
        temp.x -= 1;
    }

    // validate the downward moves
    temp = structuredClone(start);
    while (true) {
        if (validateMove(board, moves, start, {x: temp.x, y: temp.y})) {
            break;
        }
        temp.y += 1;
    }

    // validate the upward moves
    temp = structuredClone(start);
    while (true) {
        if (validateMove(board, moves, start, {x: temp.x, y: temp.y})) {
            break;
        }
        temp.y -= 1;
    }
}


// generates moves for a diagonal pattern (bishops, queens)
function generateDiagonalMoves(board: Piece[][], moves: Position[], start: Position) {
    // validate the down-right moves
    let temp: Position = structuredClone(start);
    while (true) {
        if (validateMove(board, moves, start, {x: temp.x, y: temp.y})) {
            break;
        }
        temp.x += 1;
        temp.y += 1;
    }

    // validate the up-left moves
    temp = structuredClone(start);
    while (true) {
        if (validateMove(board, moves, start, {x: temp.x, y: temp.y})) {
            break;
        }
        temp.x -= 1;
        temp.y -= 1;
    }

    // validate the up-right moves
    temp = structuredClone(start);
    while (true) {
        if (validateMove(board, moves, start, {x: temp.x, y: temp.y})) {
            break;
        }
        temp.x += 1;
        temp.y -= 1;
    }

    // validate the down-left moves
    temp = structuredClone(start);
    while (true) {
        if (validateMove(board, moves, start, {x: temp.x, y: temp.y})) {
            break;
        }
        temp.x -= 1;
        temp.y += 1;
    }
}


// generates moves for a king
function generateKingMoves(board: Piece[][], moves: Position[], start: Position) {
    const offsets = [ // possible offsets for different moves
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [1, 1],
        [-1, -1],
        [1, -1],
        [-1, 1]
    ]
    offsets.forEach((offset) => {
        validateMove(board, moves, start, {x: start.x+offset[0], y: start.y+offset[1]});
    })
}


// generates moves for a horse
function generateHorseMoves(board: Piece[][], moves: Position[], start: Position) {
    const offsets = [ // possible offsets for different moves
        [2, 1],
        [2, -1],
        [-2, 1],
        [-2, -1],
        [1, 2],
        [-1, 2],
        [1, -2],
        [-1, -2]
    ]
    offsets.forEach((offset) => {
        validateMove(board, moves, start, {x: start.x+offset[0], y: start.y+offset[1]});
    })
}


// generates moves for a pawn
function generatePawnMoves(board: Piece[][], moves: Position[], start: Position) {
    const startPiece = board[start.y][start.x];

    if (startPiece.color === Color.WHITE) {
        const offsets = [ // possible offsets for different moves of a white pawn
            [0, -1],
            [1, -1],
            [-1, -1]
        ]
        offsets.forEach((offset) => {
            validateMove(board, moves, start, {x: start.x+offset[0], y: start.y+offset[1]});
        })

        // on a white pawn's first move, validate 1 or 2 steps forward
        // (for loop because we might end early due to a blocked path)
        if (start.y === 6) {
            for (let i = 1; i < 3; i++) {
                if (validateMove(board, moves, start, {x: start.x, y: start.y-i})) {
                    break;
                }
            }
        }

    } else {
        const offsets = [ // possible offsets for different moves of a black pawn
            [0, 1],
            [1, 1],
            [-1, 1]
        ]
        offsets.forEach((offset) => {
            validateMove(board, moves, start, {x: start.x+offset[0], y: start.y+offset[1]});
        })

        // on a black pawn's first move, validate 1 or 2 steps forward
        // (for loop because we might end early due to a blocked path)
        if (start.y === 1) {
            for (let i = 1; i < 3; i++) {
                if (validateMove(board, moves, start, {x: start.x, y: start.y+i})) {
                    break;
                }
            }
        }
    }
}


// generates a list of legal moves for a piece, given the board and a starting position
export function generateMoves(board: Piece[][], start: Position) {
    const moves: Position[] = [];
    const startPiece = board[start.y][start.x];

    console.log(startPiece.rank);
    console.log(start);

    // generate the corresponding moves according to the piece's rank
    if (startPiece.rank === Rank.ROOK) {
        generateCrossMoves(board, moves, start);

    } else if (startPiece.rank === Rank.BISHOP) {
        generateDiagonalMoves(board, moves, start);

    } else if (startPiece.rank === Rank.QUEEN) {
        generateCrossMoves(board, moves, start);
        generateDiagonalMoves(board, moves, start);

    } else if (startPiece.rank === Rank.KING) {
        generateKingMoves(board, moves, start);

    } else if (startPiece.rank === Rank.HORSE) {
        generateHorseMoves(board, moves, start);

    } else if (startPiece.rank === Rank.PAWN) {
        generatePawnMoves(board, moves, start);
    }

    console.log(moves);

    return moves;
}