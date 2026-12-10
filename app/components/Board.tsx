// by Yi Ji (Wayne) Wang

"use client";
import styled from "styled-components";
import {useState} from "react";
import {makeBoard} from "@/lib/board";
import {Piece} from "@/lib/types/Piece";
import {Position} from "@/lib/types/Position";
import {containsPos, generateMoves} from "@/lib/moves";
import {Color} from "@/lib/enums/Color";
import {Rank} from "@/lib/enums/Rank";
import {Button} from "@mui/material";


// heading to show whose turn it is (or who won)
const TurnHeading = styled.h2<{$turnColor: string}>`
    color: ${(props) => props.$turnColor};
    
    justify-content: center;
    font-family: "Trebuchet MS", Verdana, Arial, sans-serif;
    margin: 1vw;
`;


// div that wraps around TurnHeading and the restart button
const InfoDiv = styled.div`
    width: fit-content;
    text-align: center;
    margin: auto;
    background-color: rosybrown;
`;


// the chess board
const BoardDiv = styled.div`
    width: fit-content;
    display: grid;
    grid-template-columns: repeat(8, 1fr);
    margin: auto;
    border: rosybrown 1vw solid;
`;


// a square within the chess board
// $pos: the square's position [x, y] and is used to determine if it's black or white
// $legal: whether this square is a legal move for a piece (will turn red if it is)
const SquareDiv = styled.button<{$pos: Position, $legal: boolean}>`
    background-color: ${(props) =>
        props.$legal ? "red"
        : (props.$pos.x % 2 === 0 && props.$pos.y % 2 === 0) || (props.$pos.x % 2 === 1 && props.$pos.y % 2 == 1) ? "lightgray"
        : "darkgray"
    };
    
    display: flex;
    width: 80px;
    height: 80px;
    justify-content: center;
    align-items: center;
    transition: 0.2s;
    
    &:hover {
        opacity: 0.67;
    }
`;


// a text icon of a chess piece
const PieceIcon = styled.h1<{$piece: Piece}>`
    color: ${(props) => props.$piece.color};
    font-size: 67px;
`;


export default function Board() {
    const [board, setBoard] = useState<Piece[][]>(makeBoard());         // matrix representing the chess board
    const [start, setStart] = useState<Position>({x: -1, y: -1});       // the starting position for a move
    const [moves, setMoves] = useState<Position[]>([]);                 // a list of legal moves for a piece
    const [turnColor, setTurnColor] = useState<string>(Color.WHITE);    // the color of the player who's going
    const [winMsg, setWinMsg] = useState<string>('');                   // a message to say that someone won

    // resets a move by clearing the starting position and legal moves
    function resetMove() {
        setStart({x: -1, y: -1});
        setMoves([]);
    }

    // resets all the useState variables to restart the game
    function restartGame() {
        setBoard(makeBoard());
        resetMove();
        setTurnColor(Color.WHITE);
        setWinMsg('');
    }

    // changes the turn color
    function changeTurn() {
        if (turnColor === Color.WHITE) {
            setTurnColor(Color.BLACK);
        } else {
            setTurnColor(Color.WHITE);
        }
    }

    // starts a move (pos is the position that the player clicked)
    function startMove(pos: Position) {
        const piece = board[pos.y][pos.x];

        if (winMsg) {
            return;

        // generate the legal moves if you clicked on your own piece
        } else if (piece.rank !== Rank.EMPTY && turnColor === piece.color) {
            setStart(pos);
            setMoves(generateMoves(board, pos));

        // if you clicked a legal move, resolve (end) that move
        } else if (containsPos(moves, pos)) {
            endMove(pos);

        // otherwise reset the move (u probably clicked an empty square or smth)
        } else {
            resetMove();
        }
    }

    // resolves a move by moving the piece
    function endMove(end: Position) {
        const startPiece = board[start.y][start.x];
        const endPiece = board[end.y][end.x];
        const tempBoard = structuredClone(board);

        // put my piece to the end position
        tempBoard[start.y][start.x] = {rank: Rank.EMPTY, color: startPiece.color};
        tempBoard[end.y][end.x] = {rank: startPiece.rank, color: startPiece.color};
        setBoard(tempBoard);

        resetMove();

        // if you captured the king, you win!
        if (endPiece.rank === Rank.KING) {
            setWinMsg(`${turnColor} Wins!`);
            return;
        }
        changeTurn();
    }

    return (
        <>
            <InfoDiv>
                <TurnHeading $turnColor={turnColor}>{winMsg ? '' : `${turnColor}'s Turn`}</TurnHeading>
                <TurnHeading $turnColor={turnColor}>{winMsg}</TurnHeading>

                {/* a button to restart the game after someone wins */}
                {
                    winMsg
                    ? <Button variant={"contained"} onClick={restartGame}>
                        {winMsg ? 'Restart' : ''}
                        </Button>
                    : ''
                }
            </InfoDiv>

            <BoardDiv>{
                // map over each row and piece of the board
                board.map((row, y) =>
                    row.map((piece, x) =>

                        <SquareDiv
                            key={String(x) + String(y)}
                            onClick={() => startMove({x: x, y: y})}
                            $pos={{x: x, y: y}}
                            $legal={containsPos(moves, {x: x, y: y})}
                        >
                            <PieceIcon $piece={piece}>{piece.rank}</PieceIcon>
                        </SquareDiv>
                    )
                )
            }</BoardDiv>
        </>
    )
}