// by Wayne

"use client";
import styled from "styled-components";
import {useState} from "react";
import {makeBoard} from "@/lib/board";
import {Piece} from "@/lib/types/Piece";
import {Position} from "@/lib/types/Position";
import {containsMove, generateMoves} from "@/lib/moves";
import {Color} from "@/lib/enums/Color";
import {Rank} from "@/lib/enums/Rank";


const InfoDiv = styled.div`
    display: inline-block;
    width: 20vh;
    border: 2px solid red;
`;


const BoardDiv = styled.div`
    width: fit-content;
    display: inline-grid;
    place-items: center;
    grid-template-columns: repeat(8, 1fr);
    margin: 5vh auto auto 15vw;
`;


const StyledSquare = styled.button<{$pos: Position, $legal: boolean}>`
    display: flex;
    width: 80px;
    height: 80px;
    justify-content: center;
    align-items: center;
    
    background-color: ${(props) =>
        props.$legal ? "red"
        : (props.$pos.x % 2 === 0 && props.$pos.y % 2 === 0) || (props.$pos.x % 2 === 1 && props.$pos.y % 2 == 1) ? "lightgray"
        : "darkgray"
    };
    
    &:hover {
        opacity: 0.67;
    }
`;


const PieceIcon = styled.h1<{$piece: Piece}>`
    color: ${(props => props.$piece.color === Color.WHITE ? "white" : "black")};
    font-size: 50px;
`;


export default function Board() {
    const [board, setBoard] = useState<Piece[][]>(makeBoard());
    const [start, setStart] = useState<Position>({x: -1, y: -1});
    const [moves, setMoves] = useState<Position[]>([]);
    const [turnColor, setTurnColor] = useState<string>(Color.WHITE);

    function resetMove() {
        setStart({x: -1, y: -1});
        setMoves([]);
    }

    function changeTurn() {
        if (turnColor === Color.WHITE) {
            setTurnColor(Color.BLACK);
        } else {
            setTurnColor(Color.WHITE);
        }
    }

    function startMove(pos: Position) {
        const piece = board[pos.y][pos.x];

        if (piece.kind !== Rank.EMPTY && turnColor === piece.color) {
            if (start.x !== -1) {
                resetMove();
            } else {
                setStart(pos);
                setMoves(generateMoves(board, pos));
            }

        } else if (containsMove(moves, pos)) {
            endMove(pos);

        } else {
            resetMove();
        }
    }

    function endMove(end: Position) {
        const myPiece = board[start.y][start.x]
        const tempBoard = structuredClone(board);

        tempBoard[start.y][start.x] = {kind: Rank.EMPTY, color: myPiece.color};
        tempBoard[end.y][end.x] = {kind: myPiece.kind, color: myPiece.color};
        setBoard(tempBoard);

        resetMove();
        changeTurn();
    }

    return (
        <>
            <BoardDiv>{
                board.map((row, y) =>
                    row.map((piece, x) =>

                        <StyledSquare
                            key={String(x) + String(y)}
                            onClick={() => startMove({x: x, y: y})}
                            $pos={{x: x, y: y}}
                            $legal={containsMove(moves, {x: x, y: y})}
                        >
                            <PieceIcon $piece={piece}>{piece.kind}</PieceIcon>
                        </StyledSquare>
                    )
                )
            }</BoardDiv>

            <InfoDiv>
                hi
            </InfoDiv>
        </>
    )
}