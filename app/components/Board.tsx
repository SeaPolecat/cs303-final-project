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
import {Button} from "@mui/material";


const StyledHeading = styled.h2<{$turnColor: string}>`
    margin: 1vw;
    justify-content: center;
    color: ${(props) => props.$turnColor};
`;


const InfoDiv = styled.div`
    width: fit-content;
    text-align: center;
    margin: auto;
    background-color: rosybrown;
`;


const BoardDiv = styled.div`
    width: fit-content;
    display: grid;
    place-items: center;
    grid-template-columns: repeat(8, 1fr);
    margin: auto;
    border: rosybrown 15px solid;
`;


const StyledSquare = styled.button<{$pos: Position, $legal: boolean}>`
    display: flex;
    width: 80px;
    height: 80px;
    justify-content: center;
    align-items: center;
    transition: 0.2s;
    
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
    font-size: 67px;
`;


export default function Board() {
    const [board, setBoard] = useState<Piece[][]>(makeBoard());
    const [start, setStart] = useState<Position>({x: -1, y: -1});
    const [moves, setMoves] = useState<Position[]>([]);
    const [turnColor, setTurnColor] = useState<string>(Color.WHITE);
    const [winMsg, setWinMsg] = useState<string>('');

    function restartGame() {
        setBoard(makeBoard());
        resetMove();
        setTurnColor(Color.WHITE);
        setWinMsg('');
    }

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

        if (winMsg) {
            return;

        } else if (piece.rank !== Rank.EMPTY && turnColor === piece.color) {
            setStart(pos);
            setMoves(generateMoves(board, pos));

        } else if (containsMove(moves, pos)) {
            endMove(pos);

        } else {
            resetMove();
        }
    }

    function endMove(end: Position) {
        const myPiece = board[start.y][start.x];
        const enemyPiece = board[end.y][end.x];
        const tempBoard = structuredClone(board);

        tempBoard[start.y][start.x] = {rank: Rank.EMPTY, color: myPiece.color};
        tempBoard[end.y][end.x] = {rank: myPiece.rank, color: myPiece.color};
        setBoard(tempBoard);

        resetMove();

        if (enemyPiece.rank === Rank.KING) {
            setWinMsg(`${turnColor} Wins!`);
            return;
        }
        changeTurn();
    }

    return (
        <>
            <InfoDiv>
                <StyledHeading $turnColor={turnColor}>{winMsg ? '' : `${turnColor}'s Turn`}</StyledHeading>
                <StyledHeading $turnColor={turnColor}>{winMsg}</StyledHeading>

                {
                    winMsg
                    ? <Button variant={"contained"} onClick={restartGame}>
                        {winMsg ? 'Restart' : ''}
                        </Button>
                    : ''
                }
            </InfoDiv>

            <BoardDiv>{
                board.map((row, y) =>
                    row.map((piece, x) =>

                        <StyledSquare
                            key={String(x) + String(y)}
                            onClick={() => startMove({x: x, y: y})}
                            $pos={{x: x, y: y}}
                            $legal={containsMove(moves, {x: x, y: y})}
                        >
                            <PieceIcon $piece={piece}>{piece.rank}</PieceIcon>
                        </StyledSquare>
                    )
                )
            }</BoardDiv>
        </>
    )
}