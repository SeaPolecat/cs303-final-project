// by Wayne (not chatgpt)

enum Kind {
    PAWN = 'P',
    ROOK = 'R',
    HORSE = 'H',
    BISHOP = 'B',
    QUEEN = 'Q',
    KING = 'K',
    EMPTY = '_',
}

enum Color {
    WHITE = 'W',
    BLACK = 'B',
}

type Piece = {
    kind: Kind;
    color: Color;
}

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


let board: Piece[][] = [];

const BOARD_SIZE = 8;


function flipRowColor(row: Piece[]) {
    let newRow = structuredClone(row);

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

    let pawnRow = [];
    let emptyRow = [];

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
}


makeBoard();
printBoard();